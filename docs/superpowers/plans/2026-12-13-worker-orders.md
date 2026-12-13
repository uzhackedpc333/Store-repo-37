# Ishchi akkauntlar va pending buyurtmalar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Admin ishchi akkauntlarini yaratadi/boshqaradi; ishchi faqat sodda skaner sahifasida buyurtma yig'adi; admin panelida yangi bo'limda pending buyurtmani "Sotildi" (to'lov turi bilan) yoki bekor qiladi — ombor admin tasdig'ida kamayadi.

**Architecture:** Pending buyurtma = mavjud `sales` qatori (`status='pending'`). Yangi plpgsql funksiyalar `sql/worker_orders.sql` da (debt_entry.sql uslubi), MCP orqali bitta batch bilan qo'llanadi. Ishchi roli `app_metadata.store_role='worker'` (enum o'zgarmaydi). Login resolver username'ni `@worker.store.local` ga uzaytiradi. Ishchi server funksiyalari `createServerFn` + `requireSupabaseAuth`, admin amallari service-role klient bilan va serverda superadmin tekshiruvi bilan.

**Tech Stack:** TanStack Start (server functions), Supabase (Postgres 17, Auth admin API), React Query, Vitest, Tailwind CSS (mavjud `panel`/`data-table`/`badge` klasslari).

## Global Constraints

- Jadval / DDL / migration o'zgartirilmaydi. Yangi fayl faqat `sql/worker_orders.sql` (qo'shimcha funksiyalar), MCP orqali qo'llanadi.
- `supabase/migrations/` va `drizzle/` ga tegilmaydi. `src/integrations/supabase/` avtomatik fayllari tahrirlanmaydi; yangi RPC'lar klientda kengaytirilgan chaqiriladi (debt_entry uslubi).
- Mavjud funksiyalar (`store_action`, `store_overview`, `has_role`, `assert_store_owner`) o'zgartirilmaydi. Faqat `store_report` CREATE OR REPLACE bilan `status NOT IN ('pending','cancelled')` filtri oladi (Task 3).
- Yangi RPC'lar: `SECURITY DEFINER SET search_path = public`, `REVOKE EXECUTE ... FROM public, anon`, `GRANT EXECUTE ... TO authenticated`.
- Mahsulot qulflash tartibi: `id` (`product_id`) o'sish tartibida `FOR UPDATE` (store_action sale uslubi).
- Narx/tannarx snapshoti pending yaratilishda katalogdan olinadi; mijoz yuborgan narx qabul qilinmaydi.
- Ishchi: faqat `store_prepare_sale`, `store_worker_orders`, `worker_products` chaqira oladi. `store_confirm_sale`/`store_cancel_order`/`store_pending_sales` — faqat `assert_store_owner()` o'tgan superadmin.
- Har bir vazifa oxirida commit. Build har bir UI vazifasidan keyin (`npx tsc --noEmit` ham).

---

### Task 1: Login resolver + test

**Files:**
- Create: `src/lib/store/login.ts`
- Create: `src/lib/store/login.test.ts`

**Interfaces:**
- Produces: `export const WORKER_EMAIL_DOMAIN = '@worker.store.local'`, `export function resolveLogin(value: string): string`

- [ ] **Step 1: Failing test yozish**

```ts
import { describe, expect, it } from 'vitest';
import { resolveLogin, WORKER_EMAIL_DOMAIN } from './login';

describe('resolveLogin', () => {
  it('username ga worker domenini qo\'shadi', () => {
    expect(resolveLogin(' ishchi1 ')).toBe(`ishchi1${WORKER_EMAIL_DOMAIN}`);
    expect(resolveLogin('temir.ali')).toBe(`temir.ali${WORKER_EMAIL_DOMAIN}`);
  });
  it('to\'liq email ni o\'zgartirmaydi (katta-kichik harf saqlanadi, trim)', () => {
    expect(resolveLogin('U@Gmail.com ')).toBe('U@Gmail.com');
  });
  it('bo\'sh yoki faqat @ bo\'lsa xato beradi', () => {
    expect(() => resolveLogin('')).toThrow();
    expect(() => resolveLogin('   ')).toThrow();
    expect(() => resolveLogin('@gmail.com')).toThrow();
  });
});
```

- [ ] **Step 2: Test ishlamasligini tasdiqlash**

Run: `npx vitest run src/lib/store/login.test.ts`
Expected: FAIL — `Cannot find module './login'`

- [ ] **Step 3: Implementatsiya**

```ts
// Ishchi login: "ishchi1" username ham, "u@gmail.com" email ham qabul qilinadi.
// Username bo'lsa @worker.store.local domeniga uzaytiriladi (bitta resolver —
// login ekrani va admin yaratishi bir xil qoidani ishlatadi).
export const WORKER_EMAIL_DOMAIN = '@worker.store.local';

export function resolveLogin(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Loginni kiriting');
  if (trimmed.startsWith('@')) throw new Error('Login noto‘g‘ri');
  return trimmed.includes('@') ? trimmed : `${trimmed}${WORKER_EMAIL_DOMAIN}`;
}
```

- [ ] **Step 4: Test o'tishini tasdiqlash**

Run: `npx vitest run src/lib/store/login.test.ts`
Expected: PASS (3 test)

- [ ] **Step 5: Commit**

```bash
git add src/lib/store/login.ts src/lib/store/login.test.ts
git commit -m "feat(store): login resolver for worker username/email"
```

---

### Task 2: SQL — worker_orders.sql (5 RPC)

**Files:**
- Create: `sql/worker_orders.sql`

**Interfaces:**
- Produces (hammasi `public`, `SECURITY DEFINER SET search_path = public`):
  - `worker_products() RETURNS jsonb`
  - `store_prepare_sale(p_data jsonb) RETURNS jsonb` — `{key, customer_name?, customer_phone?, items:[{product_id, quantity}]}`; `quantity <= stock` tekshiruvi, omborga tegmaydi, idempotent
  - `store_confirm_sale(p_data jsonb) RETURNS jsonb` — `{sale_id, cash, card, customer_name?, customer_phone?, due_date?}`; faqat superadmin
  - `store_cancel_order(p_sale_id uuid) RETURNS jsonb` — faqat superadmin
  - `store_worker_orders(p_actor_id uuid) RETURNS jsonb` — faqat o'zi (yoki superadmin)
  - `store_pending_sales() RETURNS jsonb` — faqat superadmin; pending ro'yxati (chek, mijoz, ishchi, items, total, sana)

**SQL mazmuni (to'liq fayl):**

Fayl sarlavhasi va 5 funksiya. Har funksiya uchun `REVOKE EXECUTE ... FROM public, anon; GRANT ... TO authenticated;`.

```sql
CREATE OR REPLACE FUNCTION public.worker_products() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Ishchi faqat mahsulot ro'yxatini (tannarxsiz) oladi.
  IF NOT (public.has_role(auth.uid(), 'superadmin')
      OR coalesce(auth.jwt()->'app_metadata'->>'store_role', '') = 'worker') THEN
    RAISE EXCEPTION 'Kirish taqiqlangan' USING ERRCODE = '42501';
  END IF;
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT id, name, sku, barcode, qr_id, selling_price, stock, unit
    FROM products WHERE NOT archived ORDER BY name LIMIT 500) t), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.store_prepare_sale(p_data jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  key_n uuid := nullif(p_data->>'key', '')::uuid;
  cid uuid;
  sid uuid;
  x jsonb;
  pr products%rowtype;
  qty numeric;
  subtotal numeric := 0;
  cost_total numeric := 0;
  result jsonb;
BEGIN
  IF coalesce(auth.jwt()->'app_metadata'->>'store_role', '') <> 'worker'
     AND NOT public.has_role(auth.uid(), 'superadmin') THEN
    RAISE EXCEPTION 'Kirish taqiqlangan' USING ERRCODE = '42501';
  END IF;
  IF key_n IS NULL THEN RAISE EXCEPTION 'So‘rov kaliti kerak'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(key_n::text, 0));
  SELECT to_jsonb(s) INTO result FROM sales s WHERE idempotency_key = key_n;
  IF result IS NOT NULL THEN RETURN result; END IF;
  IF jsonb_typeof(p_data->'items') <> 'array' OR jsonb_array_length(p_data->'items') = 0 THEN
    RAISE EXCEPTION 'Kamida bitta mahsulot qo‘shing';
  END IF;
  -- Mijoz (ixtiyoriy): ism berilsa yoziladi, bo'sh bo'lsa NULL.
  IF length(trim(coalesce(p_data->>'customer_name', ''))) > 0 THEN
    INSERT INTO customers(name, phone)
    VALUES (trim(p_data->>'customer_name'), trim(coalesce(p_data->>'customer_phone', '')))
    RETURNING id INTO cid;
  END IF;
  -- Mahsulotlar id tartibida qulflanadi; narx katalogdan snapshot.
  FOR x IN SELECT jsonb_build_object('product_id', e->>'product_id', 'quantity', sum((e->>'quantity')::numeric))
             FROM jsonb_array_elements(p_data->'items') e
            GROUP BY e->>'product_id' ORDER BY e->>'product_id' LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid FOR UPDATE;
    qty := (x->>'quantity')::numeric;
    IF qty IS NULL OR qty <= 0 THEN RAISE EXCEPTION 'Miqdor noto‘g‘ri: %', pr.name; END IF;
    IF pr.archived THEN RAISE EXCEPTION 'Mahsulot arxivlangan: %', pr.name; END IF;
    IF qty > pr.stock THEN RAISE EXCEPTION 'Omborda yetarli mahsulot yo‘q: %', pr.name; END IF;
    subtotal := subtotal + round(qty * pr.selling_price, 2);
    cost_total := cost_total + round(qty * pr.purchase_price, 2);
  END LOOP;
  IF subtotal <= 0 THEN RAISE EXCEPTION 'Buyurtma summasi noldan katta bo‘lishi kerak'; END IF;
  INSERT INTO sales(customer_id, total, discount, cost, cash, card, debt, status, actor_id, idempotency_key)
  VALUES (cid, subtotal, 0, cost_total, 0, 0, 0, 'pending', auth.uid(), key_n)
  RETURNING id INTO sid;
  FOR x IN SELECT jsonb_build_object('product_id', e->>'product_id', 'quantity', sum((e->>'quantity')::numeric))
             FROM jsonb_array_elements(p_data->'items') e
            GROUP BY e->>'product_id' ORDER BY e->>'product_id' LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid;
    qty := (x->>'quantity')::numeric;
    INSERT INTO sale_items(sale_id, product_id, name, unit, quantity, price, cost)
    VALUES (sid, pr.id, pr.name, pr.unit, qty, pr.selling_price, pr.purchase_price);
  END LOOP;
  SELECT to_jsonb(s) INTO result FROM sales s WHERE id = sid;
  INSERT INTO audit_logs(action, entity_id, actor_id, after_data)
  VALUES ('pending_sale', sid, auth.uid(), result);
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_confirm_sale(p_data jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  sid uuid := (p_data->>'sale_id')::uuid;
  sr sales%rowtype;
  pr products%rowtype;
  x jsonb;
  qty numeric;
  cash_n numeric := coalesce((p_data->>'cash')::numeric, 0);
  card_n numeric := coalesce((p_data->>'card')::numeric, 0);
  debt_n numeric;
  cid uuid;
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  SELECT * INTO STRICT sr FROM sales WHERE id = sid FOR UPDATE;
  IF sr.status <> 'pending' THEN RAISE EXCEPTION 'Faqat kutilayotgan buyurtmani tasdiqlash mumkin'; END IF;
  IF cash_n < 0 OR card_n < 0 OR cash_n + card_n > sr.total THEN
    RAISE EXCEPTION 'To‘lov summasi noto‘g‘ri';
  END IF;
  debt_n := sr.total - cash_n - card_n;
  -- Qarz bo'lsa mijoz kerak: mavjud yoki ism bilan yangi yoziladi.
  cid := sr.customer_id;
  IF debt_n > 0 AND cid IS NULL THEN
    IF length(trim(coalesce(p_data->>'customer_name', ''))) = 0 THEN
      RAISE EXCEPTION 'Qarz uchun mijoz ismini kiriting';
    END IF;
    INSERT INTO customers(name, phone)
    VALUES (trim(p_data->>'customer_name'), trim(coalesce(p_data->>'customer_phone', '')))
    RETURNING id INTO cid;
  END IF;
  -- Ombordan tushirish, mahsulotlar id tartibida qulflanadi.
  FOR x IN SELECT to_jsonb(i) FROM sale_items i WHERE sale_id = sid ORDER BY product_id LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid FOR UPDATE;
    qty := (x->>'quantity')::numeric;
    IF qty > pr.stock THEN RAISE EXCEPTION 'Omborda yetarli mahsulot yo‘q: %', pr.name; END IF;
    UPDATE products SET stock = stock - qty, updated_at = now() WHERE id = pr.id;
    INSERT INTO inventory_movements(product_id, previous_quantity, new_quantity, difference, reason, sale_id, actor_id)
    VALUES (pr.id, pr.stock, pr.stock - qty, -qty, 'Ishchi buyurtmasi', sid, auth.uid());
  END LOOP;
  UPDATE sales SET status = 'completed', cash = cash_n, card = card_n, debt = debt_n,
    customer_id = cid WHERE id = sid;
  IF cash_n > 0 THEN
    INSERT INTO cash_transactions(kind, amount, method, sale_id, description)
    VALUES ('sale', cash_n, 'cash', sid, 'Naqd savdo');
  END IF;
  IF card_n > 0 THEN
    INSERT INTO cash_transactions(kind, amount, method, sale_id, description)
    VALUES ('sale', card_n, 'card', sid, 'Karta orqali savdo');
  END IF;
  IF debt_n > 0 THEN
    INSERT INTO debt_records(customer_id, sale_id, amount, due_date, notes)
    VALUES (cid, sid, debt_n, nullif(p_data->>'due_date', '')::date, coalesce(p_data->>'notes', ''));
  END IF;
  SELECT to_jsonb(s) INTO result FROM sales s WHERE id = sid;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data, after_data)
  VALUES ('confirm_sale', sid, auth.uid(), to_jsonb(sr), result);
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_cancel_order(p_sale_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  sr sales%rowtype;
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  SELECT * INTO STRICT sr FROM sales WHERE id = p_sale_id FOR UPDATE;
  IF sr.status <> 'pending' THEN RAISE EXCEPTION 'Faqat kutilayotgan buyurtmani bekor qilish mumkin'; END IF;
  UPDATE sales SET status = 'cancelled' WHERE id = p_sale_id RETURNING to_jsonb(sales.*) INTO result;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data, after_data)
  VALUES ('cancel_order', p_sale_id, auth.uid(), to_jsonb(sr), result);
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_pending_sales() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.assert_store_owner();
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT s.id, s.receipt, s.total, s.cost, s.created_at, s.status,
           c.name AS customer, c.phone,
           ap.display_name AS worker_name,
           coalesce((SELECT jsonb_agg(i ORDER BY i.name) FROM sale_items i WHERE i.sale_id = s.id), '[]') AS items
    FROM sales s
    LEFT JOIN customers c ON c.id = s.customer_id
    LEFT JOIN profiles ap ON ap.id = s.actor_id
    WHERE s.status = 'pending'
    ORDER BY s.created_at ASC LIMIT 200) t), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.store_worker_orders(p_actor_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() <> p_actor_id AND NOT public.has_role(auth.uid(), 'superadmin') THEN
    RAISE EXCEPTION 'Kirish taqiqlangan' USING ERRCODE = '42501';
  END IF;
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT s.id, s.receipt, s.total, s.status, s.created_at, c.name AS customer,
           coalesce((SELECT jsonb_agg(i ORDER BY i.name) FROM sale_items i WHERE i.sale_id = s.id), '[]') AS items
    FROM sales s LEFT JOIN customers c ON c.id = s.customer_id
    WHERE s.actor_id = p_actor_id AND s.status IN ('pending', 'completed')
    ORDER BY s.created_at DESC LIMIT 100) t), '[]'::jsonb);
END $$;
```

- [ ] **Step 1: Faylni yozish** — yuqoridagi SQL ni `sql/worker_orders.sql` sifatida saqlash (izoh sarlavhasi bilan, debt_entry.sql uslubida).
- [ ] **Step 2: MCP bilan qo'llash** — `execute_sql` bitta batch. Agar MCP multi-statement reddiksa: funksiyalar ketma-ket, keyin REVOKE/GRANT.
- [ ] **Step 3: Verify** (kutilgan: `prosecdef=true`, `config`da `search_path=public`, `authenticated_ok=true`, `anon_ok=false`):

```sql
select p.oid::regprocedure as proc, p.prosecdef,
       has_function_privilege('authenticated', p.oid::regprocedure::text, 'execute') as auth_ok,
       has_function_privilege('anon', p.oid::regprocedure::text, 'execute') as anon_ok
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in
  ('worker_products','store_prepare_sale','store_confirm_sale','store_cancel_order','store_pending_sales','store_worker_orders');
```

- [ ] **Step 4: Commit**

```bash
git add sql/worker_orders.sql
git commit -m "feat(db): worker order RPCs (prepare/confirm/cancel/pending)"
```

---

### Task 3: SQL — store_report pending filtri

**Files:**
- Modify: `sql/worker_orders.sql` (oxiriga qo'shish — apply'dan oldin) yoki alohida: `sql/store_report_patch.sql`

**Interfaces:**
- Consumes: joriy `store_report(p_date date)` tanasi (tarixda `pg_get_functiondef` bilan olingan).
- Produces: bir xil funksiya, har bir `sales`/`sale_items` agregatiga `status NOT IN ('pending','cancelled')` filtri.

- [ ] **Step 1: Joriy tanani olish** — MCP: `select pg_get_functiondef(...)` (store_report). Natijani `sql/store_report.sql` ga yozish (CREATE OR REPLACE shaklida).
- [ ] **Step 2: Filtr qo'shish** — har bir `FROM sales WHERE ...` va `JOIN sales s ON ...` agregatiga: `AND status <> 'pending' AND status <> 'cancelled'` / `s.status NOT IN ('pending','cancelled')`.
- [ ] **Step 3: MCP bilan qo'llash** va verify: `pg_get_functiondef` da `pending` so'zi borligini tekshirish.
- [ ] **Step 4: Commit**

```bash
git add sql/store_report.sql
git commit -m "feat(db): exclude pending/cancelled sales from store_report"
```

---

### Task 4: Server funksiyalar — ishchi CRUD + RPC wrapperlar

**Files:**
- Create: `src/lib/store/worker.functions.ts`
- Modify: `src/lib/store/types.ts` (yangi turlar)

**Interfaces:**
- Produces:
  ```ts
  export interface WorkerInfo { id: string; email: string; display_name: string }
  export interface PendingOrder {
    id: string; receipt: string; total: number; cost: number; created_at: string; status: string;
    customer: string | null; phone: string | null; worker_name: string | null;
    items: SaleItem[];
  }
  export interface MyOrder {
    id: string; receipt: string; total: number; status: string; created_at: string;
    customer: string | null; items: SaleItem[];
  }
  ```
- Server funksiyalar (hammasi `.middleware([requireSupabaseAuth])`):
  - `listWorkers()` — superadmin; `supabaseAdmin.auth.admin.listUsers()` dan `store_role='worker'` filter, `display_name` user_metadata'dan
  - `createWorker({ login, password, display_name? })` — superadmin; `resolveLogin()`, `admin.createUser({ email, password, email_confirm: true, app_metadata: { store_role: 'worker', must_change_password: false }, user_metadata: { display_name } })`; + `profiles` ga yozish (`insert into profiles(id, display_name)`) — `worker_name` shu yerdan keladi; email band bo'lsa xato matni tarjima qilinadi
  - `updateWorker({ id, login?, password?, display_name? })` — superadmin; `admin.updateUserById`; login o'zgarsa email yangilanadi; display_name o'zgarsa `profiles` ham
  - `deleteWorker({ id })` — superadmin; `admin.deleteUser(id)`
  - `getWorkerProducts()` — worker yoki superadmin; `worker_products` RPC
  - `prepareSale({ key, customer_name?, customer_phone?, items })` — worker; `store_prepare_sale` RPC (kengaytirilgan chaqiruv, debt_entry uslubi)
  - `getMyOrders()` — worker; `store_worker_orders(auth.uid())` — uid server contextdan
  - `getPendingSales()` — superadmin; `store_pending_sales` RPC
  - `confirmSale({ sale_id, cash, card, customer_name?, customer_phone?, due_date? })` — superadmin; `store_confirm_sale` RPC
  - `cancelOrder({ sale_id })` — superadmin; `store_cancel_order` RPC

- [ ] **Step 1: `types.ts` ga `WorkerInfo`/`PendingOrder`/`MyOrder` qo'shish.**
- [ ] **Step 2: `worker.functions.ts` yozish** — `changeOwnerPassword` patterni: har funksiyada `has_role(..., 'superadmin')` tekshiruvi; `supabaseAdmin` lazy import handler ichida; RPC chaqiruvlari `debtEntry` dagi kabi kengaytirilgan client.
- [ ] **Step 3: Typecheck + build**

Run: `npx tsc --noEmit`
Expected: PASS (xato bo'lsa tuzatish)

- [ ] **Step 4: Commit**

```bash
git add src/lib/store/worker.functions.ts src/lib/store/types.ts
git commit -m "feat(store): worker account server functions and order RPC wrappers"
```

---

### Task 5: Auth — worker resolver va yo'naltirish

**Files:**
- Modify: `src/components/store/auth.tsx`
- Modify: `src/routes/_authenticated.tsx` (sidebar limiti + worker yo'naltirish route guard)

**Interface:** `auth.tsx` login submitida email resolverdan o'tkaziladi; `app_metadata.store_role === 'worker'` bo'lsa `/worker` ga, aks holda mavjud oqim.

- [ ] **Step 1: `auth.tsx` o'zgartirish**
  - `email` maydon: `type="text"`, `autoComplete="username"`, label "Login yoki email".
  - Submit: `const email = resolveLogin(String(form.get('email') ?? ''))`.
  - Muvaffaqiyatli kirgach: `const role = data.user.app_metadata['store_role']`; worker bo'lsa `/worker`, superadmin bo'lsa mavjud mantiq (`must_change_password` → `/change-password`, aks holda `/dashboard`). `useEffect` avto-yo'naltirishda ham xuddi shunday.
- [ ] **Step 2: `_authenticated.tsx` route guard**
  - `beforeLoad`: user `store_role === 'worker'` bo'lsa — faqat `/worker` sahifasiga ruxsat, boshqasiga redirect `/worker`. Superadmin bo'lsa mavjud oqim.
  - `/worker` dan tashqari sahifalar worker'ga yopiq.
- [ ] **Step 3: Sidebar** — Settings ustiga yangi punkt: `{ to: "/worker-orders", label: "Yangi buyurtmalar", icon: ClipboardList }`, faqat superadmin uchun (`store_role` bo'lmagan). Badge: pending soni — `store_pending_sales()` query'dan (`pendingCount`). Query faqat superadmin layoutda ishlaydi (RLS funksiya xato bersa 0 deb ko'rsatiladi).
- [ ] **Step 4: Build + typecheck**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/store/auth.tsx src/routes/_authenticated.tsx
git commit -m "feat(auth): worker login routing and admin pending-orders nav"
```

---

### Task 6: Ishchi sahifasi (WorkerPage)

**Files:**
- Create: `src/components/store/worker.tsx`
- Create: `src/routes/_authenticated/worker.tsx`
- Modify: `src/lib/store/queries.ts` (`workerProductsQuery`, `myOrdersQuery`, `usePrepareSale`)

**Interfaces:**
- Consumes: `getWorkerProducts`, `prepareSale`, `getMyOrders` (Task 4); `CameraScanner`, `scannedProduct`, `cartQuantity`, `Modal`, `PageHeading`, `money`, `quantity` (mavjud).
- Produces: `WorkerPage` komponenti.

UI:
- Katta "+" tugmasi ("Yangi buyurtma").
- Form (Modal): mijoz ism-familiya (ixtiyoriy), mahsulot qo'shish: skaner tugmasi (kamera `CameraDialog`) yoki kod inputi yoki mahsulot select; miqdor (o'lchov birligi label bilan), narx (readonly — katalog narxi ko'rsatiladi, tahrirlanmaydi); qatorlar ro'yxati (nomi, miqdor+birlik, narx, jami, o'chirish); jami summa; "Tamomlash" tugmasi (`crypto.randomUUID()` key bilan, double-submit himoyasi backendda).
- "Mening buyurtmalarim" — ro'yxat (order kartalari): chek, mijoz, mahsulotlar mini-ro'yxati, jami, holat badge ("Kutilmoqda" sariq / "Sotildi" yashil).

- [ ] **Step 1: `queries.ts` ga query/mutation qo'shish:**
  ```ts
  export const workerProductsQuery = () => queryOptions({ queryKey: ['worker-products'], queryFn: () => getWorkerProducts(), staleTime: 30_000 });
  export const myOrdersQuery = () => queryOptions({ queryKey: ['my-orders'], queryFn: () => getMyOrders(), staleTime: 30_000 });
  export function usePrepareSale() { ... invalidate ['my-orders'] ... }
  ```
- [ ] **Step 2: `WorkerPage`** (`src/components/store/worker.tsx`) — POS dan olingan pattern: `scan()` → `scannedProduct(products, code)`, `cartQuantity` bilan miqdor clamp, camera dialog.
- [ ] **Step 3: Route** (`worker.tsx`) — loader ikkala query, `head` pageHead bilan ("Buyurtma yig'ish").
- [ ] **Step 4: Build + typecheck.** `npm run build` muvaffaqiyatli.
- [ ] **Step 5: Commit**

```bash
git add src/components/store/worker.tsx src/routes/_authenticated/worker.tsx src/lib/store/queries.ts
git commit -m "feat(worker): simple order-building page with scanner"
```

---

### Task 7: Admin pending ro'yxati (WorkerOrdersPage)

**Files:**
- Create: `src/components/store/worker-orders.tsx`
- Create: `src/routes/_authenticated/worker-orders.tsx`
- Modify: `src/lib/store/queries.ts` (`pendingSalesQuery`, `useConfirmSale`, `useCancelOrder`)

**Interfaces:**
- Consumes: `getPendingSales`, `confirmSale`, `cancelOrder` (Task 4).
- Produces: `WorkerOrdersPage`.

UI:
- Jadval: Sana | Chek | Mijoz (kod/ism) | Ishchi | Mahsulotlar (nomi · miqdor birlik · narx) | Jami | Amallar.
- "Sotildi" tugmasi → to'lov Modal: to'lov turi segment (Naqd/Karta/Qarz/Aralash — POS dagi uslub), naqd/karta maydonlari, qarz chiqsa mijoz nomi (agar pendingda mijoz bo'lmasa majburiy), due_date. Tasdiqlash → `confirmSale`.
- "Bekor qilish" tugmasi → confirm dialog → `cancelOrder`.
- Bo'sh holat — Empty ("Kutilayotgan buyurtmalar yo'q").

- [ ] **Step 1: `queries.ts` ga qo'shish.**
- [ ] **Step 2: `WorkerOrdersPage`** yozish (sales.tsx jadval patterni).
- [ ] **Step 3: Route** — loader `pendingSalesQuery`, head "Yangi buyurtmalar".
- [ ] **Step 4: Build + typecheck.**
- [ ] **Step 5: Commit**

```bash
git add src/components/store/worker-orders.tsx src/routes/_authenticated/worker-orders.tsx src/lib/store/queries.ts
git commit -m "feat(admin): pending worker orders page with confirm/cancel"
```

---

### Task 8: Ishchilarni boshqarish UI (Settings bloki)

**Files:**
- Modify: `src/components/store/settings.tsx` — yangi panel: "Ishchilar".
- Modify: `src/lib/store/queries.ts` (`workersQuery`, `useCreateWorker`, `useUpdateWorker`, `useDeleteWorker`)

**Interfaces:**
- Consumes: `listWorkers`, `createWorker`, `updateWorker`, `deleteWorker` (Task 4).

UI:
- Ro'yxat jadvali: Ism-familiya | Login (email) | Amallar (Tahrirlash / O'chirish).
- "Ishchi qo'shish" tugmasi → Modal forma: login, parol (ko'rsatish toggle bilan), ism-familiya (ixtiyoriy).
- Tahrirlash Modal: login, yangi parol (ixtiyoriy — bo'sh bo'lsa o'zgarmaydi), ism.
- O'chirish: confirm dialog.
- Faqat superadmin ko'radi (Settings sahifasi allaqachon faqat egaga).

- [ ] **Step 1: `queries.ts` ga qo'shish.**
- [ ] **Step 2: `SettingsPage` ga "Ishchilar" paneli + modallar** (mavjud Modal/form patterni bilan).
- [ ] **Step 3: Build + typecheck.**
- [ ] **Step 4: Commit**

```bash
git add src/components/store/settings.tsx src/lib/store/queries.ts
git commit -m "feat(settings): worker account management panel"
```

---

### Task 9: E2E tekshiruv va yakun

**Files:** — (faqat tekshiruv)

- [ ] **Step 1: Unit testlar** — `npx vitest run` PASS (login.test + mavjud testlar regresiyasiz).
- [ ] **Step 2: Build** — `npm run build` PASS.
- [ ] **Step 3: MCP e2e** (Supabase SQL Editor orqali / MCP):
  1. Ishchi yaratish (auth admin API orqali yoki UI dan `npm run dev` bilan) → `/worker` kirish.
  2. Buyurtma "Tamomlash" → `sales status='pending'` yozilishi, ombor o'zgarmagani (`select stock from products` solishtirish).
  3. Admin pending ro'yxatida ko'rinishi → "Sotildi" (naqd) → ombor kamayishi, `cash_transactions kind='sale'`, `status='completed'`, `store_report` jami o'zgarishi.
  4. Ikkinchi pending → "Bekor qilish" → `status='cancelled'`, ombor o'zgarmagani, hisobotga kirmagani.
  5. Qarz varianti: naqd qisman → `debt_records` yaratilgani.
- [ ] **Step 4: Verify SQL** — barcha yangi funksiyalar `prosecdef=true`, `anon_ok=false`, `authenticated_ok=true` (Task 2 query).
- [ ] **Step 5: Final commit** (agar tuzatishlar bo'lsa).

---

## Self-Review

**Spec qamrovi:**
- §2 qarorlar (PENDING model, variant B, to'lov tanlash, login ikki format, ishchi faqat skaner) → Task 2 (model), Task 4 (login resolver create da), Task 5 (auth/yo'naltirish), Task 6 (ishchi UI), Task 7 (admin confirm).
- §3.1 rollar (`store_role` app_metadata) → Task 4; §3.2 resolver → Task 1; §3.3 model → Task 2; §3.4 funksiyalar → Task 2; §3.5 report filtri → Task 3; §3.6 server funksiyalar → Task 4; §3.7 router/UI → Task 5, 6, 7, 8; §3.8 ishchi oqimi → Task 6.
- §4 xavfsizlik → Task 2 (GRANT/REVOKE), Task 4 (server tekshiruv), Task 5 (route guard).
- §5 xato holatlar → Task 2 SQL RAISE'lar + Task 6/7 UI toastlar.
- §6 tekshiruv → Task 9.
- §7 chegaralar (email tasdiq yo'q, narx tahrirlanmaydi, pending tahrirlanmaydi) → spec bilan mos, alohida task kerak emas.

**Placeholder scan:** Barcha qadamlar aniq fayl/kod/buyruq bilan. "Tuzatish" jumlalari faqat build fail bo'lsa — aniq sabab bilan.

**Tip mosligi:** `PendingOrder`/`MyOrder` Task 4 da e'lon qilinadi, Task 6/7 da import qilinadi. RPC nomlari Task 2 = Task 4 wrapper nomlari bilan bir xil. `resolveLogin` Task 1 → Task 4, Task 5.

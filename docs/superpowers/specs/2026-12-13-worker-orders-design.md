# Ishchi tizim: akkauntlar va buyurtmalar — Dizayn

- **Sana:** 2026-12-13
- **Holat:** Tasdiqlangan (foydalanuvchi "ha boshlaylik" dedi)
- **Repo:** `C:\Users\ANORMAL444\Documents\GitHub\Store-repo-37`
- **Supabase ref:** `xkbovyfgllyfgetnracz`

## 1. Maqsad

1. Admin ishchi akkauntlarini yaratadi, tahrirlaydi (login/parol/ism) va o'chiradi.
2. Ishchi faqat sodda sahifani ko'radi: "+" tugmasi bilan mijoz buyurtmasi ochadi, mahsulotlarni skanerlab (narx + miqdor mahsulot o'lchov birligida) qo'shadi, "Tamomlash" bosadi.
3. Admin panelida (sidebar, Settings tepasida) yangi bo'lim — kelgan buyurtmalarning ro'yxati: mijoz kodi/ismi, ishchi, mahsulotlar, jami summa. Admin "Sotildi" (to'lov turi bilan) yoki "Bekor qilish" bosadi.
4. Mahsulot ombordan **admin "Sotildi" bosganda** kamayadi (variant B): 1 kg sotilsa ombor 1 kg ga kamaygani yoziladi.

## 2. Qarorlar (tasdiqlangan)

| Savol | Qaror |
|---|---|
| Buyurtma modeli | Mavjud `sales` jadvalidagi yozuv, `status='pending'`. Yangi jadval yo'q. |
| Ombor qachon kamayadi | Admin "Sotildi" bosganda. Pending paytida ombor o'zgarmaydi. |
| To'lov | "Sotildi" oynasida tanlanadi (naqd/karta/qarz), default naqd. |
| Login formati | Ikkalasi ham: `ishchi1` (username) yoki to'liq email `u@gmail.com`. Username avtomatik `@worker.store.local` domeni bilan uzaytiriladi. |
| Ishchi ko'rishi | Faqat skaner/POS sahifasi (`/worker`) va o'zining yuborgan buyurtmalari ro'yxati. Boshqa menyular yo'q. |
| Admin pending ko'rishi | Sidebar'da Settings ustida yangi bo'lim ("Yangi buyurtmalar"), kutayotganlar soni badge bilan. |

## 3. Arxitektura

### 3.1 Rollar

- Bazada mavjud `app_role` enum faqat `superadmin`ni o'z ichiga oladi va **o'zgartirilmaydi** (Lovable migratsiya qoidasi).
- Admin (do'kon egasi) — mavjud `user_roles.role='superadmin'`.
- Ishchi — Supabase auth user `app_metadata.store_role='worker'`. RLS/server-funksiyalar shu belgini tekshiradi.
- Ishchiga parol almashtirish talab qilinmaydi: admin bergan parol bilan to'g'ridan-to'g'ri kiradi (`must_change_password=false`).

### 3.2 Login resolver

Foydalanuvchi login ekranida ikki xil yozishi mumkin:

- `u@gmail.com` (ichida `@` bor) — shu email sifatida ishlatiladi.
- `ishchi1` (ichida `@` yo'q) — `ishchi1@worker.store.local` sifatida ishlatiladi.

Resolver: bir xil funksiya (`resolveLogin()` — `src/lib/store/login.ts`, unit test bor). Login ekranidagi email validatsiyasi kengaytiriladi (`type="text"` + shu resolver).

Bu Supabase Auth'ni buzmaydi — auth faqat email+parol qabul qiladi, username shunchaki ushbu domen bilan to'ldirilgan emailga aylanadi. Yangi foydalanuvchi yaratishda shu resolverdan o'tgan email bilan `signUp`/`admin.createUser` chaqiriladi.

### 3.3 Ma'lumot modeli

> **2026-12-13 tuzatish:** `sales` jadvalidagi check constraintlar (`sales_status_check`: faqat `completed/refunded`; `sales_check`: `cash+card+debt=total`) pending yozuvni rad qiladi — shuning uchun alohida jadval modeli tanlandi.

- **Pending buyurtma** = `pending_orders` qatori (`id`, `receipt` `PO-…`, `customer_id` nullable, `customer_name/phone`, `total`, `cost`, `status` ∈ `pending/cancelled/completed`, `worker_id` = ishchi `auth.uid()`, `sale_id` nullable, `idempotency_key` UNIQUE = mijoz tomonidan har bir "Tamomlash" uchun bitta UUID (ikki marta bosilsa ikkita buyurtma chiqmaydi), `created_at`, `completed_at`) + `pending_items` qatorlari (snapshot: name/unit/quantity/price/cost). Narx/tannarx katalogdan snapshot olinadi; omborga tegilmaydi.
- **Bekor qilish** = `pending_orders.status='cancelled'` (DELETE qilinmaydi — audit iz qoladi). Omborga tegilmaydi.
- **Tasdiqlash** = bitta tranzaksiyada `sales` (`status='completed'`, `cash/card/debt`, check: `cash+card+debt=total`) + `sale_items` + ombor `stock-qty` + `inventory_movements` + `cash_transactions` + (qarz bo'lsa) `debt_records`, keyin `pending_orders.status='completed'`, `sale_id` bog'lanadi.

### 3.4 SQL funksiyalar (`sql/worker_orders.sql`)

Yangi fayl (xuddi `sql/debt_entry.sql` namunasi bilan). Har biri `SECURITY DEFINER SET search_path = public`, ochiq funksiyalar `REVOKE EXECUTE ... FROM public, anon`, `GRANT ... TO authenticated`. MCP orqali bitta batch bilan qo'llanadi.

| Funksiya | Argument | Kim chaqiradi | Vazifasi |
|---|---|---|---|
| `public.worker_products()` | — | worker | Ishchiga mahsulotlar ro'yxati: `id, name, sku, barcode, qr_id, selling_price, stock, unit` (arxivlanmagan, `LIMIT 500`). Pul/tannarx berilmaydi. |
| `public.store_prepare_order(p_data jsonb)` | `{key, customer_name?, customer_phone?, items:[{product_id, quantity}]}` | worker | Pending buyurtma yaratadi (`pending_orders` + `pending_items`): mahsulotlarni `id` tartibida `FOR UPDATE` qulflaydi, `selling_price/purhase_price` snapshot (katalogdan), `total/cost` hisoblaydi. **Omborga tegmaydi.** `customer_name` berilsa mijoz yoziladi (`customer_id`), bo'sh bo'lsa `NULL`. Idempotent: `key` bo'yicha takrorlanmaydi. |
| `public.store_confirm_order(p_data jsonb)` | `{order_id, cash, card, customer_name?, customer_phone?, due_date?}` | superadmin (`assert_store_owner()`) | Buyurtmani tasdiqlaydi: bitta tranzaksiyada `sales` (`completed`, `cash/card/debt`) + `sale_items` + ombor (`stock -= qty`, `inventory_movements`, reason: `Ishchi buyurtmasi`) + `cash_transactions` + (qarz bo'lsa) `debt_records`; `pending_orders.status='completed'`, `sale_id` bog'lanadi. |
| `public.store_cancel_order(p_order_id uuid)` | — | superadmin | Buyurtmani bekor qiladi (`status='cancelled'`). Faqat `status='pending'` bo'lsa. |
| `public.store_worker_orders(p_actor_id uuid)` | — | worker (faqat o'zi) | Ishchining yuborganlari, yangi avval: chek, holat, jami, buyurtma vaqti. |

Tekshiruvlar (`store_prepare_order`): `key` majburiy, `items` — kamida bitta, `quantity > 0`, mahsulot mavjud va arxivlanmagan, `quantity <= stock` (zaxira tekshiruvi foydalanuvchiga darhol xato chiqishi uchun), takroriy kalit (idempotency).

`store_confirm_order` tekshiruvlari: buyurtma mavjud va `status='pending'`, to'lov summasi (`cash+card`) `total`dan katta bo'lmasligi, qarz chiqsa — `customer_id` yoki `customer_name` bo'lishi kerak.

### 3.5 `store_report` — tegilmaydi

Pending alohida jadvalda bo'lgani uchun hisobotga avtomatik kirmaydi. `store_report` o'zgartirilmaydi.

### 3.6 Server funksiyalar (`src/lib/store/worker.functions.ts`)

- `listWorkers()` — faqat `superadmin`: barcha ishchilar (auth.users dan, `app_metadata.store_role='worker'`), ism (`user_metadata.display_name`), email. Admin service role bilan olinadi.
- `createWorker({login, password, display_name?})` — `superadmin` tekshiruvi serverda, `supabaseAdmin.auth.admin.createUser({ email: resolveLogin(login), password, email_confirm: true, app_metadata: { store_role: 'worker' }, user_metadata: { display_name } })`. Qaytaradi: yangi user id/email.
- `updateWorker({id, login?, password?, display_name?})` — `admin.updateUserById`.
- `deleteWorker({id})` — `admin.deleteUser(id)`. Ishchining pending buyurtmalari qolsa ham sotuv yozuvlari `actor_id` bilan qoladi (tarix buzilmaydi).
- `getMyOrders()` / `workerAction` — yuqoridagi RPC'larni chaqiradigan yupqa server funksiyalar (mavjud `storeAction` uslubida).

### 3.7 Router va UI

| Fayl | O'zgarish |
|---|---|
| `src/routes/_authenticated.tsx` | Sidebar: Settings ustida yangi bo'lim bo'lmi: **`/worker-orders`** — label "Yangi buyurtmalar", icon `ClipboardList`, badge — pending soni. Faqat `superadmin` ko'radi. |
| `src/routes/_authenticated/worker.tsx` | Ishchi sahifasi. |
| `src/routes/_authenticated/worker-orders.tsx` | Admin pending ro'yxati. |
| `src/components/store/worker.tsx` | `WorkerPage` — "+" tugmasi, buyurtma formasi, skaner (mavjud `CameraScanner` + `scannedProduct`), miqdor/narx kiritish, "Tamomlash", "Mening buyurtmalarim" ro'yxati. |
| `src/components/store/worker-orders.tsx` | `WorkerOrdersPage` — admin ro'yxati, "Sotildi" (to'lov oynasi: naqd/karta/qarz, default naqd) va "Bekor qilish" tugmalari. |
| `src/components/store/auth.tsx` | Login resolver; `has_role` tekshiruvidan keyin worker bo'lsa `/worker` ga yo'naltirish; email maydon `type="text"`. |
| `src/lib/store/store.functions.ts` | `listPendingSales` ga `pending` kiritish uchun `store_overview`ga tegmay turib — alohida RPC `store_pending_sales()` (admin). Bu funksiya `sql/worker_orders.sql` ichida. |

`worker_orders` naviga faqat admin ro'yxatidan olinadi (`listPendingSales`), badge soni ham shu ro'yxat uzunligidan (oldingi `unread` usulida `store_overview.metrics.unread` bilan bir xil namunada).

### 3.8 Ishchi sahifasi oqimi

1. `/worker` ochiladi → `worker_products()` mahsulotlarni oladi.
2. "+" — yangi buyurtma formasi: mijoz ism-familiya kiritiladi (yoki bo'sh qoldiriladi — bo'sh bo'lsa `customer_id = NULL`, keyin "Sotildi"da admin kerak bo'lsa yana kiritishi mumkin, aks holda `"Naqd mijoz"` deb yoziladi).
3. Har bir mahsulot: skaner/kamera yoki qidiruv → miqdor o'lchov birligida (2 dona, 1.5 kg) va narx (default katalog narxi) kiritiladi → "Qo'shish".
4. Qatorlar ro'yxatda: nomi, miqdor `unit`, narx, jami; o'chirish tugmasi.
5. "Tamomlash" → `store_prepare_sale` (idempotency `key` bilan). Muvaffaqiyat — buyurtma "Mening buyurtmalarim" ro'yxatiga `pending` holatda tushadi.
6. Ro'yxat — `store_worker_orders(auth.uid())`, holat: "Kutilmoqda" / "Sotildi" / (bekor qilingan — ko'rinmaydi).

Ombordan tushish confirme'da bo'lgani uchun kamayish **admin "Sotildi" bosganda** bo'ladi — foydalanuvchi so'nggi qarori shu.

## 4. Xavfsizlik

- Barcha yangi RPC'lar `SECURITY DEFINER SET search_path = public`, `GRANT EXECUTE ... TO authenticated`, `REVOKE ... FROM public, anon`.
- `store_prepare_sale` va `store_worker_orders` — faqat `store_role='worker'` (YOKI `superadmin` ham ishlata oladi, test uchun? — Yoki: ishchiga kerak bo'lsa ham, admin `assert_store_owner` dan o'tmasa xato. **Qaror: pending yaratish faqat worker'ga** — admin o'zi POS orqali sotadi, aralashuv sug'urtalarida ayniqsa (mavjud `store_overview` funksiyalari buzilmasin).)
- `store_confirm_sale` va `store_cancel_order` — faqat `assert_store_owner()` (mavjud funksiya, o'zgartirilmaydi).
- Server funksiyalar (`listWorkers`, `createWorker`, …) — `middleware([requireSupabaseAuth])` + serverda `has_role(..., 'superadmin')` tekshiruvi (mavjud `changeOwnerPassword` uslubida).
- Ishchiga pullar ma'lumoti ko'rinmaydi: `worker_products` tannarx bermaydi, `store_worker_orders` faqat o'zining pendinglarini.
- Hech qanday jadval, migration, `user_roles` yozuvi o'zgarishi yo'q. Enum o'zgartirilmaydi.

## 5. Xatolar va holatlar

| Holat | Xulosa |
|---|---|
| Ishchi login: username mavjud emas / parol xato | "Email yoki parol noto'g'ri" (mavjud uslubda) |
| Ishchi buyurtma: mahsulot ombor yetarli emas | "Omborda yetarli mahsulot yo'q: …" — buyurtma yaratilmaydi |
| Mavjud pending bo'yicha ikki marta bosilsa | Ikkinchi bosish mavjud pendingni qaytaradi (yangi yozuv yo'q) |
| Admin "Sotildi": miqdor endi ombordan oshib ketgan (boshqa sotuv bo'lgan) | Xato: "Omborda yetarli mahsulot yo'q: … — Sotildi tasdiqlanmadi" |
| Admin "Sotildi": qarz summasi > 0 va mijoz nomi berilmagan | Xato: "Qarz uchun mijoz ismi kerak" |
| Bekor qilingan buyurtma bitta holatdan boshqa holatda bosilsa | Xato: "Faqat kutilayotgan buyurtmani bekor qilish mumkin" |

## 6. Tekshirish

1. **MCP SQL qo'llash:** `sql/debt_entry.sql` uslubida bitta batch. Verify so'rovlar: funksiyalar mavjudligi, `prosecdef`, `proconfig`, `has_function_privilege(authenticated/anon)`.
2. **Unit test:** `src/lib/store/login.test.ts` — resolver (username → domain, email → o'zgarmas).
3. **Build:** `npm run build` muvaffaqiyatli (TanStack route tree avtomatik yangilanadi).
4. **Manual e2e (Supabase):** 
   - Ishchi yaratish → login (username bilan) → `/worker` ochilishi.
   - Buyurtma "Tamomlash" → pending yaratilish (ombor o'zgarmagani tekshiriladi).
   - Admin panelida pending ko'rinishi → "Sotildi" (naqd) → ombor kamayishi, kassa yozuvi, `sales.status='completed'`, hisobotga tushishi va pending hisobotdan tushib qolgani.
   - "Bekor qilish" → yozuv o'chishi, ombor o'zgarmaganligi.

## 7. Chegaralar (bu iteratsiyada qilinmaydi)

- email tasdig'i / parolni tiklash ishchilar uchun (admin o'zi parolni yangilaydi).
- Ishchi uchun mahsulot narxini o'zgartirish huquqi (tarif — katalog narxi; buyurtmada narx maydoni faqat ko'rsatish uchun, SQL'da katalogdan olinadi).
- Pendingni tahrirlash (ishchi ham, admin ham) — faqat "Bekor qilish" + yangidan yaratish.

## 8. Fayllar ro'yxati

**Yangi:**
- `sql/worker_orders.sql`
- `src/lib/store/login.ts`, `src/lib/store/login.test.ts`
- `src/lib/store/worker.functions.ts`
- `src/components/store/worker.tsx`, `src/components/store/worker-orders.tsx`
- `src/routes/_authenticated/worker.tsx`, `src/routes/_authenticated/worker-orders.tsx`

**O'zgartiriladi:**
- `src/components/store/auth.tsx` (resolver + worker yo'naltirish)
- `src/routes/_authenticated.tsx` (sidebar punkti + badge)
- `src/lib/store/queries.ts` (yangi querylar)
- `src/lib/store/types.ts` (WorkerOrder turi)

Bartaraf etiladi: hech qanday mavjud fayl o'chirilmaydi yoki qayta yozilmaydi.

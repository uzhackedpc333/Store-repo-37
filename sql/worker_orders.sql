-- Ishchi buyurtmalari: ishchi pending buyurtma yaratadi, admin tasdiqlaydi.
--
-- Bir marta Supabase SQL Editor’da ishga tushiriladi:
--   https://supabase.com/dashboard/project/xkbovyfgllyfgetnracz/sql/new
-- Qayta ishga tushirish xavfsiz (CREATE TABLE IF NOT EXISTS / CREATE OR REPLACE FUNCTION).
--
-- Model: ALOHIDA pending_orders jadvali (sales_status_check faqat
-- completed/refunded beradi, shuning uchun sales ga pending yozilmaydi).
-- Ombordan tushirish faqat store_confirm_order’da (admin "Sotildi",
-- bitta tranzaksiyada sales + sale_items + ombor + kassa/qarz yoziladi).
-- Mavjud store_action / store_overview / store_report ga tegilmagan.

CREATE TABLE IF NOT EXISTS public.pending_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt text NOT NULL
    DEFAULT ('PO-' || to_char((now() AT TIME ZONE 'Asia/Tashkent'), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  customer_id uuid REFERENCES public.customers(id),
  customer_name text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  total numeric NOT NULL DEFAULT 0 CHECK (total >= 0),
  cost numeric NOT NULL DEFAULT 0 CHECK (cost >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cancelled', 'completed')),
  worker_id uuid NOT NULL,
  sale_id uuid REFERENCES public.sales(id),
  idempotency_key uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.pending_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.pending_orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id),
  name text NOT NULL,
  unit text NOT NULL,
  quantity numeric NOT NULL CHECK (quantity > 0),
  price numeric NOT NULL CHECK (price >= 0),
  cost numeric NOT NULL CHECK (cost >= 0)
);

ALTER TABLE public.pending_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pending_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS pending_orders_status_created_idx
  ON public.pending_orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS pending_items_order_id_idx
  ON public.pending_items (order_id);

-- RLS: owner (superadmin) hamma buyurtmani o'qiydi; worker faqat o'zinikini.
DROP POLICY IF EXISTS pending_orders_read ON public.pending_orders;
CREATE POLICY pending_orders_read ON public.pending_orders FOR SELECT
  USING (public.has_role(auth.uid(), 'superadmin') OR worker_id = auth.uid());

DROP POLICY IF EXISTS pending_items_read ON public.pending_items;
CREATE POLICY pending_items_read ON public.pending_items FOR SELECT
  USING (public.has_role(auth.uid(), 'superadmin') OR EXISTS (
    SELECT 1 FROM public.pending_orders o WHERE o.id = order_id AND o.worker_id = auth.uid()));

REVOKE ALL ON public.pending_orders FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.pending_items FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.pending_orders TO authenticated;
GRANT SELECT ON public.pending_items TO authenticated;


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

CREATE OR REPLACE FUNCTION public.store_prepare_order(p_data jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  key_n uuid := nullif(p_data->>'key', '')::uuid;
  cid uuid;
  oid uuid;
  x jsonb;
  pr products%rowtype;
  qty numeric;
  subtotal numeric := 0;
  cost_total numeric := 0;
  result jsonb;
  cname text;
BEGIN
  IF coalesce(auth.jwt()->'app_metadata'->>'store_role', '') <> 'worker'
     AND NOT public.has_role(auth.uid(), 'superadmin') THEN
    RAISE EXCEPTION 'Kirish taqiqlangan' USING ERRCODE = '42501';
  END IF;
  IF key_n IS NULL THEN RAISE EXCEPTION 'So‘rov kaliti kerak'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(key_n::text, 0));

  SELECT to_jsonb(o) INTO result FROM pending_orders o WHERE idempotency_key = key_n;
  IF result IS NOT NULL THEN RETURN result; END IF;

  IF jsonb_typeof(p_data->'items') <> 'array' OR jsonb_array_length(p_data->'items') = 0 THEN
    RAISE EXCEPTION 'Kamida bitta mahsulot qo‘shing';
  END IF;

  -- Mahsulotlar id tartibida qulflanadi; narx katalogdan snapshot olinadi
  -- (mijoz yuborgan narx hisobga olinmaydi). Omborga tegilmaydi.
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

  -- Mijoz: ism berilsa customers yozuvi yaratiladi; bo'sh bo'lsa faqat kod.
  IF length(trim(coalesce(p_data->>'customer_name', ''))) > 0 THEN
    INSERT INTO customers(name, phone)
    VALUES (trim(p_data->>'customer_name'), trim(coalesce(p_data->>'customer_phone', '')))
    RETURNING id INTO cid;
  END IF;

  INSERT INTO pending_orders(customer_id, customer_name, customer_phone, total, cost, status, worker_id, idempotency_key)
  VALUES (cid,
          coalesce(nullif(trim(p_data->>'customer_name'), ''), ''),
          coalesce(nullif(trim(p_data->>'customer_phone'), ''), ''),
          subtotal, cost_total, 'pending', auth.uid(), key_n)
  RETURNING id INTO oid;

  FOR x IN SELECT jsonb_build_object('product_id', e->>'product_id', 'quantity', sum((e->>'quantity')::numeric))
             FROM jsonb_array_elements(p_data->'items') e
            GROUP BY e->>'product_id' ORDER BY e->>'product_id' LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid;
    qty := (x->>'quantity')::numeric;
    INSERT INTO pending_items(order_id, product_id, name, unit, quantity, price, cost)
    VALUES (oid, pr.id, pr.name, pr.unit, qty, pr.selling_price, pr.purchase_price);
  END LOOP;

  SELECT to_jsonb(o) INTO result FROM pending_orders o WHERE id = oid;
  INSERT INTO audit_logs(action, entity_id, actor_id, after_data)
  VALUES ('pending_order', oid, auth.uid(), result);
  -- Admin bildirishnomasi: yangi buyurtma keldi.
  SELECT receipt INTO cname FROM pending_orders WHERE id = oid;
  INSERT INTO order_notifications(order_id, message)
  VALUES (oid, 'Yangi buyurtma: ' || coalesce(cname, '') || ' · ' || subtotal::text || ' so‘m');
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_confirm_order(p_data jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  oid uuid := (p_data->>'order_id')::uuid;
  ord pending_orders%rowtype;
  pr products%rowtype;
  x jsonb;
  qty numeric;
  cash_n numeric := coalesce((p_data->>'cash')::numeric, 0);
  card_n numeric := coalesce((p_data->>'card')::numeric, 0);
  debt_n numeric;
  cid uuid;
  sid uuid;
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  SELECT * INTO STRICT ord FROM pending_orders WHERE id = oid FOR UPDATE;
  IF ord.status <> 'pending' THEN RAISE EXCEPTION 'Faqat kutilayotgan buyurtmani tasdiqlash mumkin'; END IF;
  IF cash_n < 0 OR card_n < 0 OR cash_n + card_n > ord.total THEN
    RAISE EXCEPTION 'To‘lov summasi noto‘g‘ri';
  END IF;
  debt_n := ord.total - cash_n - card_n;

  -- Qarz bo'lsa mijoz kerak (mavjud yoki ism bilan yangi yoziladi).
  cid := ord.customer_id;
  IF cid IS NULL AND length(trim(ord.customer_name)) > 0 THEN
    INSERT INTO customers(name, phone)
    VALUES (trim(ord.customer_name), trim(ord.customer_phone))
    RETURNING id INTO cid;
  END IF;
  IF debt_n > 0 AND cid IS NULL THEN
    IF length(trim(coalesce(p_data->>'customer_name', ''))) = 0 THEN
      RAISE EXCEPTION 'Qarz uchun mijoz ismini kiriting';
    END IF;
    INSERT INTO customers(name, phone)
    VALUES (trim(p_data->>'customer_name'), trim(coalesce(p_data->>'customer_phone', '')))
    RETURNING id INTO cid;
  END IF;

  -- Sotuv yoziladi (check constraint: cash + card + debt = total).
  INSERT INTO sales(customer_id, total, discount, cost, cash, card, debt, status, actor_id, idempotency_key)
  VALUES (cid, ord.total, 0, ord.cost, cash_n, card_n, debt_n, 'completed', auth.uid(), gen_random_uuid())
  RETURNING id INTO sid;

  -- Qatorlar (snapshot narx/tannarx saqlanadi) + ombordan tushirish.
  FOR x IN SELECT to_jsonb(i) FROM pending_items i WHERE order_id = oid ORDER BY product_id LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid FOR UPDATE;
    qty := (x->>'quantity')::numeric;
    IF qty > pr.stock THEN RAISE EXCEPTION 'Omborda yetarli mahsulot yo‘q: %', pr.name; END IF;
    INSERT INTO sale_items(sale_id, product_id, name, unit, quantity, price, cost)
    VALUES (sid, pr.id, (x->>'name')::text, (x->>'unit')::text, qty,
            (x->>'price')::numeric, (x->>'cost')::numeric);
    UPDATE products SET stock = stock - qty, updated_at = now() WHERE id = pr.id;
    INSERT INTO inventory_movements(product_id, previous_quantity, new_quantity, difference, reason, sale_id, actor_id)
    VALUES (pr.id, pr.stock, pr.stock - qty, -qty, 'Ishchi buyurtmasi', sid, auth.uid());
  END LOOP;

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

  UPDATE pending_orders SET status = 'completed', sale_id = sid, customer_id = cid,
    completed_at = now() WHERE id = oid;

  SELECT to_jsonb(o) INTO result FROM pending_orders o WHERE id = oid;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data, after_data)
  VALUES ('confirm_order', oid, auth.uid(), to_jsonb(ord), result);
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_cancel_order(p_order_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  ord pending_orders%rowtype;
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  SELECT * INTO STRICT ord FROM pending_orders WHERE id = p_order_id FOR UPDATE;
  IF ord.status <> 'pending' THEN RAISE EXCEPTION 'Faqat kutilayotgan buyurtmani bekor qilish mumkin'; END IF;
  UPDATE pending_orders SET status = 'cancelled' WHERE id = p_order_id
    RETURNING to_jsonb(pending_orders.*) INTO result;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data, after_data)
  VALUES ('cancel_order', p_order_id, auth.uid(), to_jsonb(ord), result);
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.store_pending_orders() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.assert_store_owner();
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT o.id, o.receipt, o.total, o.cost, o.created_at, o.status,
           c.name AS customer, c.phone,
           ap.display_name AS worker_name,
           coalesce((SELECT jsonb_agg(jsonb_build_object(
             'product_id', i.product_id, 'name', i.name, 'unit', i.unit,
             'quantity', i.quantity, 'price', i.price, 'cost', i.cost,
             'image_path', p.image_path) ORDER BY i.name)
             FROM pending_items i JOIN products p ON p.id = i.product_id
             WHERE i.order_id = o.id), '[]') AS items
    FROM pending_orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    LEFT JOIN profiles ap ON ap.id = o.worker_id
    WHERE o.status = 'pending'
    ORDER BY o.created_at ASC LIMIT 200) t), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.store_worker_orders(p_actor_id uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() <> p_actor_id AND NOT public.has_role(auth.uid(), 'superadmin') THEN
    RAISE EXCEPTION 'Kirish taqiqlangan' USING ERRCODE = '42501';
  END IF;
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT o.id, o.receipt, o.total, o.status, o.created_at, c.name AS customer,
           coalesce((SELECT jsonb_agg(i ORDER BY i.name) FROM pending_items i WHERE i.order_id = o.id), '[]') AS items
    FROM pending_orders o LEFT JOIN customers c ON c.id = o.customer_id
    WHERE o.worker_id = p_actor_id AND o.status IN ('pending', 'completed')
    ORDER BY o.created_at DESC LIMIT 100) t), '[]'::jsonb);
END $$;

REVOKE EXECUTE ON FUNCTION public.worker_products() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.worker_products() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_prepare_order(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_prepare_order(jsonb) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_confirm_order(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_confirm_order(jsonb) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_cancel_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_cancel_order(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_pending_orders() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_pending_orders() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_worker_orders(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_worker_orders(uuid) TO authenticated;

-- Mahsulotni doimiy o'chirish (faqat superadmin).
-- Bog'liq qatorlar (sale_items, purchase_items, inventory_movements,
-- notifications, pending_items) bitta tranzaksiyada o'chiriladi;
-- to'liq nusxa audit_logs ga yoziladi (tarix buzilmaydi).
CREATE OR REPLACE FUNCTION public.store_delete_product(p_product_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  pr products%rowtype;
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  SELECT * INTO STRICT pr FROM products WHERE id = p_product_id FOR UPDATE;
  result := to_jsonb(pr);
  DELETE FROM sale_items WHERE product_id = p_product_id;
  DELETE FROM purchase_items WHERE product_id = p_product_id;
  DELETE FROM inventory_movements WHERE product_id = p_product_id;
  DELETE FROM notifications WHERE product_id = p_product_id;
  DELETE FROM pending_items WHERE product_id = p_product_id;
  DELETE FROM products WHERE id = p_product_id;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data)
  VALUES ('delete_product', p_product_id, auth.uid(), result);
  RETURN result;
END $$;

REVOKE EXECUTE ON FUNCTION public.store_delete_product(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_delete_product(uuid) TO authenticated;

-- Bir nechta mahsulotni bitta tranzaksiyada doimiy o'chirish.
CREATE OR REPLACE FUNCTION public.store_delete_products(p_ids uuid[]) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  pid uuid;
  pr products%rowtype;
  deleted int := 0;
BEGIN
  PERFORM public.assert_store_owner();
  IF p_ids IS NULL OR array_length(p_ids, 1) IS NULL THEN
    RAISE EXCEPTION 'O‘chirish uchun mahsulot tanlanmagan';
  END IF;
  FOR pid IN SELECT DISTINCT unnest(p_ids) LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = pid FOR UPDATE;
    DELETE FROM sale_items WHERE product_id = pid;
    DELETE FROM purchase_items WHERE product_id = pid;
    DELETE FROM inventory_movements WHERE product_id = pid;
    DELETE FROM notifications WHERE product_id = pid;
    DELETE FROM pending_items WHERE product_id = pid;
    DELETE FROM products WHERE id = pid;
    INSERT INTO audit_logs(action, entity_id, actor_id, before_data)
    VALUES ('delete_product', pid, auth.uid(), to_jsonb(pr));
    deleted := deleted + 1;
  END LOOP;
  RETURN jsonb_build_object('deleted', deleted);
END $$;

REVOKE EXECUTE ON FUNCTION public.store_delete_products(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_delete_products(uuid[]) TO authenticated;

-- Yangi buyurtma bildirishnomalari (admin uchun).
-- Mavjud `notifications` faqat mahsulot ogohlantirishlari uchun
-- (product_id NOT NULL FK + severity check low/out/resolved) — unga tegilmaydi.
CREATE TABLE IF NOT EXISTS public.order_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.pending_orders(id) ON DELETE CASCADE,
  message text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.order_notifications ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS order_notifications_unread_idx
  ON public.order_notifications (read_at, created_at DESC);
DROP POLICY IF EXISTS order_notifications_read ON public.order_notifications;
CREATE POLICY order_notifications_read ON public.order_notifications FOR SELECT
  USING (public.has_role(auth.uid(), 'superadmin'));
REVOKE ALL ON public.order_notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.order_notifications TO authenticated;

-- Yangi buyurtmada admin bildirishnomasi.
CREATE OR REPLACE FUNCTION public.store_order_notifications() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.assert_store_owner();
  RETURN coalesce((SELECT jsonb_agg(t) FROM (
    SELECT n.id, n.order_id, n.message, n.read_at, n.created_at,
           o.receipt, o.total, ap.display_name AS worker_name
    FROM order_notifications n
    JOIN pending_orders o ON o.id = n.order_id
    LEFT JOIN profiles ap ON ap.id = o.worker_id
    ORDER BY n.created_at DESC LIMIT 100) t), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.store_mark_order_notifications_read(p_id uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.assert_store_owner();
  UPDATE order_notifications SET read_at = now()
  WHERE read_at IS NULL AND (p_id IS NULL OR id = p_id);
  RETURN jsonb_build_object('ok', true);
END $$;

REVOKE EXECUTE ON FUNCTION public.store_order_notifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_order_notifications() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.store_mark_order_notifications_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_mark_order_notifications_read(uuid) TO authenticated;

-- SAYTNI TO'LIQ RESET QILISH (faqat superadmin).
-- Barcha operatsion tarix o'chiriladi, do'kon sozlamalari standartga qaytadi.
-- Qaytarib bo'lmaydi — audit_logs ga yozuv qoladi.
CREATE OR REPLACE FUNCTION public.store_reset_all() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result jsonb;
BEGIN
  PERFORM public.assert_store_owner();
  EXECUTE 'TRUNCATE TABLE
    public.order_notifications,
    public.pending_items,
    public.pending_orders,
    public.notifications,
    public.inventory_movements,
    public.debt_payments,
    public.debt_records,
    public.cash_transactions,
    public.supplier_payments,
    public.purchase_items,
    public.purchases,
    public.sale_items,
    public.sales,
    public.suppliers,
    public.customers,
    public.products,
    public.categories,
    public.daily_reports
    RESTART IDENTITY CASCADE';
  UPDATE public.store_settings SET
    name = 'STORE CONTROL', address = '', phone = '', min_stock = 5, label_size = '50x30',
    units = ARRAY['Dona','Kg','Gram','Litr','Metr','Pachka','Quti','Qop'],
    expense_categories = ARRAY['Ijara','Elektr','Transport','Ish haqi','Ta’mirlash','Boshqa']
  WHERE id = true;
  INSERT INTO audit_logs(action, actor_id, after_data)
  VALUES ('reset_all', auth.uid(), jsonb_build_object('at', now()));
  result := jsonb_build_object('ok', true, 'at', now());
  RETURN result;
END $$;

REVOKE EXECUTE ON FUNCTION public.store_reset_all() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.store_reset_all() TO authenticated;

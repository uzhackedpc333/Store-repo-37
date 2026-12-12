-- Qarz daftaridan to‘g‘ridan-to‘g‘ri qarz yozish (nasiya savdo).
--
-- Bir marta Supabase SQL Editor’da ishga tushiriladi:
--   https://supabase.com/dashboard/project/xkbovyfgllyfgetnracz/sql/new
-- Qayta ishga tushirish xavfsiz (CREATE OR REPLACE FUNCTION).
--
-- Nega alohida funksiya: `store_action('sale')` har bir qator narxini
-- products.selling_price dan oladi. Qarz daftarida esa kelishilgan narx
-- katalog narxidan farq qilishi mumkin, shuning uchun bu funksiya
-- items[].price ni qabul qiladi. Mavjud `store_action` ga tegilmagan.
--
-- Muvozanat: sotuv yozuvi, sale_items, ombor harakati, debt_records va
-- audit_logs bitta tranzaksiyada, mahsulotlar id tartibida qulflanadi.

CREATE OR REPLACE FUNCTION public.store_debt_entry(p_data jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  key_n uuid := nullif(p_data->>'key', '')::uuid;
  cid uuid := nullif(p_data->>'customer_id', '')::uuid;
  sid uuid;
  x jsonb;
  pr products%rowtype;
  qty numeric;
  price_n numeric;
  subtotal numeric := 0;
  cost_total numeric := 0;
  result jsonb;
  cname text;
BEGIN
  PERFORM public.assert_store_owner();

  IF key_n IS NULL THEN
    RAISE EXCEPTION 'So‘rov kaliti kerak';
  END IF;

  -- Takroriy yuborishdan himoya (ikki marta bosilsa qarz ikki marta yozilmaydi).
  PERFORM pg_advisory_xact_lock(hashtextextended(key_n::text, 0));
  SELECT to_jsonb(s) INTO result FROM sales s WHERE idempotency_key = key_n;
  IF result IS NOT NULL THEN
    RETURN result;
  END IF;

  IF cid IS NULL THEN
    cname := trim(coalesce(p_data->>'customer_name', ''));
    IF length(cname) = 0 THEN
      RAISE EXCEPTION 'Mijozni tanlang yoki yangi mijoz ismini kiriting';
    END IF;
    INSERT INTO customers(name, phone)
    VALUES (cname, trim(coalesce(p_data->>'customer_phone', '')))
    RETURNING id INTO cid;
  ELSIF NOT EXISTS (SELECT 1 FROM customers WHERE id = cid) THEN
    RAISE EXCEPTION 'Mijoz topilmadi';
  END IF;

  IF jsonb_typeof(p_data->'items') <> 'array' OR jsonb_array_length(p_data->'items') = 0 THEN
    RAISE EXCEPTION 'Kamida bitta mahsulot qo‘shing';
  END IF;

  -- 1) Qulflash va summalarni hisoblash.
  FOR x IN SELECT value FROM jsonb_array_elements(p_data->'items') ORDER BY value->>'product_id' LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid FOR UPDATE;
    qty := (x->>'quantity')::numeric;
    price_n := coalesce((x->>'price')::numeric, pr.selling_price);
    IF qty IS NULL OR qty <= 0 THEN
      RAISE EXCEPTION 'Miqdor noto‘g‘ri: %', pr.name;
    END IF;
    IF price_n IS NULL OR price_n < 0 THEN
      RAISE EXCEPTION 'Narx noto‘g‘ri: %', pr.name;
    END IF;
    IF pr.archived THEN
      RAISE EXCEPTION 'Mahsulot arxivlangan: %', pr.name;
    END IF;
    IF qty > pr.stock THEN
      RAISE EXCEPTION 'Omborda yetarli mahsulot yo‘q: %', pr.name;
    END IF;
    subtotal := subtotal + round(qty * price_n, 2);
    cost_total := cost_total + round(qty * pr.purchase_price, 2);
  END LOOP;

  IF subtotal <= 0 THEN
    RAISE EXCEPTION 'Qarz summasi noldan katta bo‘lishi kerak';
  END IF;

  -- 2) Sotuv: to‘liq qarz (naqd va karta 0).
  INSERT INTO sales(customer_id, total, discount, cost, cash, card, debt, actor_id, idempotency_key)
  VALUES (cid, subtotal, 0, cost_total, 0, 0, subtotal, auth.uid(), key_n)
  RETURNING id INTO sid;

  -- 3) Qatorlar, tannarx nusxasi va ombor harakati.
  FOR x IN SELECT value FROM jsonb_array_elements(p_data->'items') ORDER BY value->>'product_id' LOOP
    SELECT * INTO STRICT pr FROM products WHERE id = (x->>'product_id')::uuid;
    qty := (x->>'quantity')::numeric;
    price_n := coalesce((x->>'price')::numeric, pr.selling_price);
    INSERT INTO sale_items(sale_id, product_id, name, unit, quantity, price, cost)
    VALUES (sid, pr.id, pr.name, pr.unit, qty, price_n, pr.purchase_price);
    UPDATE products SET stock = stock - qty, updated_at = now() WHERE id = pr.id;
    INSERT INTO inventory_movements(product_id, previous_quantity, new_quantity, difference, reason, sale_id, actor_id)
    VALUES (pr.id, pr.stock, pr.stock - qty, -qty, 'Nasiya (qarz daftari)', sid, auth.uid());
  END LOOP;

  -- 4) Qarz yozuvi.
  INSERT INTO debt_records(customer_id, sale_id, amount, due_date, notes)
  VALUES (cid, sid, subtotal, nullif(p_data->>'due_date', '')::date, coalesce(p_data->>'notes', ''));

  SELECT to_jsonb(s) INTO result FROM sales s WHERE id = sid;
  INSERT INTO audit_logs(action, entity_id, actor_id, before_data, after_data)
  VALUES ('debt_entry', sid, auth.uid(), NULL, result);
  RETURN result;
END $$;

REVOKE EXECUTE ON FUNCTION public.store_debt_entry(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.store_debt_entry(jsonb) TO authenticated;

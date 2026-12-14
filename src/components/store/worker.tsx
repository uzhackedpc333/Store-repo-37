import { useEffect, useMemo, useRef, useState } from 'react';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Minus, Plus, ScanLine, Search, Trash2, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { myOrdersQuery, usePrepareSale, workerProductsQuery } from '@/lib/store/queries';
import { cartQuantity, money, playScanBeep, quantity, dateTime } from '@/lib/store/domain';
import { scannedProduct } from '@/lib/store/scanning';
import type { WorkerProduct } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton } from './common';
import { CameraDialog } from './scanner';
import { toast } from 'sonner';

interface CartLine { product_id: string; quantity: number }

export function WorkerPage({ openSignal = 0 }: { openSignal?: number }) {
  const { data: products } = useSuspenseQuery(workerProductsQuery());
  const { data: orders } = useSuspenseQuery(myOrdersQuery());
  const client = useQueryClient();
  const prepare = usePrepareSale();
  const input = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [code, setCode] = useState('');
  const [search, setSearch] = useState('');
  const [camera, setCamera] = useState(false);
  const [key, setKey] = useState(() => crypto.randomUUID());

  const items = cart.flatMap((i) => {
    const p = products.find((v) => v.id === i.product_id);
    return p ? [{ ...i, product: p }] : [];
  });
  const total = items.reduce((s, i) => s + i.quantity * i.product.selling_price, 0);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => !q || [p.name, p.sku, p.barcode].some((v) => v.toLowerCase().includes(q)));
  }, [products, search]);

  function resetForm() {
    setCart([]); setCustomerName(''); setCustomerPhone(''); setCode(''); setSearch('');
    setKey(crypto.randomUUID());
  }

  // Pastki paneldagi katta "+" tugmasidan ochiladi.
  const firstSignal = useRef(openSignal);
  useEffect(() => {
    if (openSignal === firstSignal.current) return;
    setOpen(true); resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  function add(id: string) {
    const p = products.find((v) => v.id === id);
    if (!p) return;
    try {
      const current = cart.find((i) => i.product_id === id)?.quantity ?? 0;
      const qty = cartQuantity(current, 1, p.stock);
      setCart((old) => old.some((i) => i.product_id === id)
        ? old.map((i) => i.product_id === id ? { ...i, quantity: qty } : i)
        : [...old, { product_id: id, quantity: qty }]);
    } catch {
      toast.error('Omborda yetarli mahsulot yo‘q');
    }
  }

  function scan(value: string) {
    const p = scannedProduct(products.map((x) => ({ ...x, archived: false })), value);
    if (p) { playScanBeep(); add(p.id); }
    else toast.error('Mahsulot topilmadi');
    setCode(''); input.current?.focus();
  }

  function changeQty(id: string, next: number) {
    const p = products.find((v) => v.id === id);
    if (!p) return;
    try {
      cartQuantity(0, next, p.stock);
      setCart((c) => next === 0 ? c.filter((i) => i.product_id !== id) : c.map((i) => i.product_id === id ? { ...i, quantity: next } : i));
    } catch { toast.error('Miqdor zaxiradan oshmasligi kerak'); }
  }

  async function finish() {
    if (!items.length) { toast.error('Kamida bitta mahsulot qo‘shing'); return; }
    try {
      await prepare.mutateAsync({
        key,
        customer_name: customerName.trim() || null,
        customer_phone: customerPhone.trim() || null,
        items: cart,
      });
      await client.invalidateQueries({ queryKey: ['my-orders'] });
      setOpen(false); resetForm();
    } catch { /* toast mutationda */ }
  }

  return (
    <>
      <PageHeading title="Buyurtma yig'ish" subtitle="Yangi buyurtma yarating, mahsulotlarni skanerlab qo'shing va tamomlang.">
        <Button size="lg" className="worker-add-btn" onClick={() => { setOpen(true); resetForm(); }}><Plus size={24} />Yangi buyurtma</Button>
      </PageHeading>

      <h2 className="worker-orders-title">Mening buyurtmalarim</h2>
      {orders.length ? (
        <div className="wo-list">
          {orders.map((o) => (
            <article key={o.id} className="panel wo-card">
              <div className="wo-card-head">
                <div>
                  <strong className="mono">{o.receipt}</strong>
                  <div className="muted text-xs mt-1">
                    {o.customer || 'Ismsiz'} · {dateTime(o.created_at)}
                  </div>
                </div>
                <div className="wo-card-total">
                  <span className="muted text-xs">Jami</span>
                  <strong>{money(o.total)} so‘m</strong>
                </div>
              </div>

              <div className="wo-card-items">
                {o.items.map((i, idx) => (
                  <div key={idx} className="wo-item">
                    <span><strong>{i.name}</strong> <span className="muted">· {quantity(i.quantity)} {i.unit.toLowerCase()}</span></span>
                    <span className="muted">{money(i.quantity * i.price)} so‘m</span>
                  </div>
                ))}
              </div>

              <div className="wo-card-foot">
                <span className="muted text-xs">{o.items.length} ta mahsulot</span>
                {o.status === 'pending'
                  ? <span className="badge debt">Kutilmoqda</span>
                  : <span className="badge">Sotildi</span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel"><Empty title="Hali buyurtma yo‘q" text="“+” tugmasini bosib birinchi buyurtmani yarating." /></section>
      )}

      {open && (
        <Modal title="Yangi buyurtma" open onClose={() => { if (!prepare.isPending) setOpen(false); }} wide>
          <div className="form-grid mb-4">
            <label>Ism-familiya (ixtiyoriy)
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Mijoz ismi — bo'sh qolsa faqat kod ketadi" />
            </label>
            <label>Telefon (ixtiyoriy)
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} type="tel" placeholder="+998 …" />
            </label>
          </div>

          <form className="scan-field" onSubmit={(e) => { e.preventDefault(); scan(code); }}>
            <ScanLine size={22} />
            <input ref={input} autoFocus aria-label="Skaner kodi" placeholder="Shtrix kod / QR kodni skanerlang…" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="button" variant="outline" size="sm" onClick={() => setCamera(true)}><Camera />Kamera</Button>
          </form>

          <div className="filter-bar">
            <div className="search-field">
              <Search />
              <input aria-label="Mahsulot qidirish" placeholder="Mahsulot qidirish…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="product-grid" style={{ maxHeight: 240, overflowY: 'auto' }}>
            {shown.slice(0, 60).map((p) => (
              <Button key={p.id} variant="ghost" className="product-tile" disabled={p.stock === 0} onClick={() => add(p.id)}>
                <strong>{p.name}</strong>
                <div className="tile-price">
                  <span>{money(p.selling_price)} so‘m</span>
                  <small>{quantity(p.stock)} {p.unit.toLowerCase()}</small>
                </div>
              </Button>
            ))}
          </div>

          <div className="panel mt-4" style={{ padding: 12 }}>
            <h3 style={{ marginBottom: 8 }}>Buyurtma tarkibi</h3>
            {items.length ? items.map((i) => (
              <div className="cart-line worker-cart-line" key={i.product_id}>
                <div className="worker-cart-info">
                  <strong>{i.product.name}</strong>
                  <div className="muted text-xs">{money(i.product.selling_price)} so‘m / {i.product.unit.toLowerCase()}</div>
                </div>
                <div className="worker-cart-controls">
                  <Button variant="outline" size="icon" aria-label={`${i.product.name} kamaytirish`} onClick={() => changeQty(i.product_id, Math.max(0, i.quantity - 1))}><Minus /></Button>
                  <input aria-label={`${i.product.name} miqdori`} type="number" min={0} max={i.product.stock} step="0.001" value={i.quantity}
                    onChange={(e) => changeQty(i.product_id, Number(e.target.value))} />
                  <Button variant="outline" size="icon" aria-label={`${i.product.name} oshirish`} onClick={() => changeQty(i.product_id, i.quantity + 1)}><Plus /></Button>
                  <strong className="worker-cart-sum">{money(i.quantity * i.product.selling_price)} so‘m</strong>
                  <Button variant="ghost" size="icon" title="O'chirish" onClick={() => setCart((c) => c.filter((v) => v.product_id !== i.product_id))}><Trash2 /></Button>
                </div>
              </div>
            )) : <p className="form-note">Mahsulot skanerlang yoki ro‘yxatdan tanlang.</p>}
            {items.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <span>Jami</span><strong>{money(total)} so‘m</strong>
              </div>
            )}
          </div>

          <div className="form-actions">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={prepare.isPending}><X />Bekor qilish</Button>
            <Button onClick={finish} disabled={prepare.isPending || !items.length}><Check />Tamomlash</Button>
          </div>
        </Modal>
      )}
      {camera && <CameraDialog onScan={scan} onClose={() => setCamera(false)} />}
    </>
  );
}

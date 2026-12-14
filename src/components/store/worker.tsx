import { useEffect, useMemo, useRef, useState } from 'react';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Minus, Plus, ScanLine, Search, Trash2, X, Check, History } from 'lucide-react';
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
  const [showHistory, setShowHistory] = useState(false);
  // Skanerdan keyin: kamera yopiladi, miqdor tanlash oynasi chiqadi.
  const [qtyProduct, setQtyProduct] = useState<WorkerProduct | null>(null);
  const [qtyValue, setQtyValue] = useState(1);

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
    if (p) {
      playScanBeep();
      setCamera(false); // QR/barcode oynasi yopiladi
      const current = cart.find((i) => i.product_id === p.id)?.quantity ?? 0;
      setQtyProduct(p);
      setQtyValue(Math.min(p.stock, current + 1) || 1);
    } else {
      toast.error('Mahsulot topilmadi');
      setCamera(false);
    }
    setCode(''); input.current?.focus();
  }

  function confirmQty() {
    if (!qtyProduct) return;
    const qty = Math.round(Number(qtyValue) * 1000) / 1000;
    try {
      cartQuantity(0, qty, qtyProduct.stock);
    } catch {
      toast.error('Omborda yetarli mahsulot yo‘q');
      return;
    }
    if (qty <= 0) { toast.error('Miqdorni kiriting'); return; }
    setCart((old) => old.some((i) => i.product_id === qtyProduct.id)
      ? old.map((i) => i.product_id === qtyProduct.id ? { ...i, quantity: qty } : i)
      : [...old, { product_id: qtyProduct.id, quantity: qty }]);
    toast.success(`${qtyProduct.name} — ${quantity(qty)} ${qtyProduct.unit.toLowerCase()} qo'shildi`);
    setQtyProduct(null);
    input.current?.focus();
  }

  function bumpQty(delta: number) {
    if (!qtyProduct) return;
    const isWhole = Number.isInteger(qtyProduct.stock) && qtyProduct.unit.toLowerCase() !== 'kg' && qtyProduct.unit.toLowerCase() !== 'gram' && qtyProduct.unit.toLowerCase() !== 'litr';
    const next = isWhole ? Math.max(0, Math.round((qtyValue + delta) * 1000) / 1000) : Math.max(0, Math.round((qtyValue + delta * 0.5) * 1000) / 1000);
    setQtyValue(Math.min(next, qtyProduct.stock));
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

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const doneOrders = orders.filter((o) => o.status !== 'pending');

  return (
    <>
      <PageHeading title="Buyurtma yig'ish" subtitle="Yangi buyurtma yarating, mahsulotlarni skanerlab qo'shing va tamomlang." />

      <Button type="button" className="worker-add-btn worker-add-top" onClick={() => { setOpen(true); resetForm(); }}>
        <Plus size={26} /> Yangi buyurtma
      </Button>

      <div className="worker-section-head">
        <h2>Kutilayotgan buyurtmalar</h2>
        {doneOrders.length > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={() => setShowHistory(true)}>
            <History size={14} /> Tarix ({doneOrders.length})
          </Button>
        )}
      </div>

      {pendingOrders.length ? (
        <div className="wo-list">
          {pendingOrders.map((o) => (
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
                <span className="badge debt">Kutilmoqda</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel"><Empty title="Kutilayotgan buyurtma yo‘q" text="“+” tugmasini bosib birinchi buyurtmani yarating." /></section>
      )}

      {showHistory && (
        <Modal title="Buyurtmalar tarixi" open onClose={() => setShowHistory(false)}>
          {doneOrders.length ? (
            <div className="wo-list">
              {doneOrders.map((o) => (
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
                    <span className="badge">Sotildi</span>
                  </div>
                </article>
              ))}
            </div>
          ) : <Empty title="Tarix bo‘sh" text="Tasdiqlangan buyurtmalar shu yerda saqlanadi." />}
        </Modal>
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

      {qtyProduct && (
        <Modal title="Nechta oladi?" open lock onClose={() => { setQtyProduct(null); input.current?.focus(); }}>
          <div className="qty-pick">
            <div className="qty-pick-info">
              <strong>{qtyProduct.name}</strong>
              <div className="muted text-xs mt-1">
                {money(qtyProduct.selling_price)} so‘m / {qtyProduct.unit.toLowerCase()} · Omborda {quantity(qtyProduct.stock)} {qtyProduct.unit.toLowerCase()}
              </div>
            </div>
            <div className="qty-pick-controls">
              <Button type="button" variant="outline" size="icon" className="qty-pick-btn" aria-label="Kamaytirish" onClick={() => bumpQty(-1)}><Minus size={22} /></Button>
              <div className="qty-pick-field">
                <input
                  aria-label="Miqdori"
                  type="number" min={0} max={qtyProduct.stock} step="0.001" autoFocus
                  value={qtyValue}
                  onChange={(e) => setQtyValue(Number(e.target.value))}
                  onFocus={(e) => e.target.select()}
                />
                <span className="muted text-xs">{qtyProduct.unit.toLowerCase()}</span>
              </div>
              <Button type="button" variant="outline" size="icon" className="qty-pick-btn" aria-label="Oshirish" onClick={() => bumpQty(1)}><Plus size={22} /></Button>
            </div>
            <div className="qty-pick-total">
              <span>Jami</span>
              <strong>{money((Number(qtyValue) || 0) * qtyProduct.selling_price)} so‘m</strong>
            </div>
          </div>
          <div className="form-actions">
            <Button type="button" variant="outline" onClick={() => { setQtyProduct(null); input.current?.focus(); }}><X />Bekor qilish</Button>
            <Button type="button" onClick={confirmQty}><Check />Qo‘shish</Button>
          </div>
        </Modal>
      )}
    </>
  );
}

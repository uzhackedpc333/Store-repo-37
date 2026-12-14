import { useState, type FormEvent } from 'react';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pendingSalesQuery, storeQuery, useCancelOrder, useConfirmSale } from '@/lib/store/queries';
import { money, quantity, dateTime } from '@/lib/store/domain';
import type { PendingOrder, Sale } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';
import { ReceiptDialog } from './printing';
import { toast } from 'sonner';

export function WorkerOrdersPage() {
  const { data: orders, isFetching } = useSuspenseQuery(pendingSalesQuery());
  const { data: store } = useSuspenseQuery(storeQuery());
  const confirm = useConfirmSale();
  const cancel = useCancelOrder();
  const client = useQueryClient();

  const [target, setTarget] = useState<PendingOrder | null>(null);
  const [mode, setMode] = useState('cash');
  const [cash, setCash] = useState(0);
  const [card, setCard] = useState(0);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);

  function openConfirm(o: PendingOrder) {
    setTarget(o); setMode('cash'); setCash(o.total); setCard(0);
  }

  function changeMode(value: string) {
    if (!target) return;
    setMode(value);
    setCash(value === 'cash' ? target.total : 0);
    setCard(value === 'card' ? target.total : 0);
  }

  async function submitConfirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!target) return;
    if (cash < 0 || card < 0 || cash + card > target.total) {
      toast.error('To‘lov summasi noto‘g‘ri'); return;
    }
    const f = new FormData(e.currentTarget);
    try {
      const result = await confirm.mutateAsync({
        order_id: target.id,
        cash, card,
        customer_name: textValue(f, 'customer_name') || (target.customer ?? null),
        customer_phone: textValue(f, 'customer_phone') || (target.phone ?? null),
        due_date: textValue(f, 'due_date') || null,
      });
      setTarget(null);
      // Shu qurilmadan chekni avtomatik chop etish oynasini ochamiz.
      const refreshed = await client.fetchQuery({ ...storeQuery(), staleTime: 0 });
      const savedId = result && typeof result === 'object' ? (result as { sale_id?: string }).sale_id : undefined;
      const saved = (savedId && refreshed.sales.find((s) => s.id === savedId))
        || refreshed.sales.find((s) => s.total === target.total && s.status === 'completed' && Math.abs(new Date(s.created_at).getTime() - Date.now()) < 60_000);
      if (saved) setReceiptSale(saved);
    } catch {}
  }

  async function doCancel(o: PendingOrder) {
    if (!window.confirm(`${o.receipt} buyurtmasini bekor qilasizmi? Omborga tegilmaydi, yozuv tarixda qoladi.`)) return;
    await cancel.mutateAsync({ order_id: o.id });
  }

  return (
    <>
      <PageHeading title="Yangi buyurtmalar" subtitle="Ishchilar yuborgan buyurtmalar. “Sotildi” bosilsa mahsulot ombordan tushadi va pul yoziladi." />
      {orders.length ? (
        <div className="wo-list">
          {orders.map((o) => (
            <article key={o.id} className="panel wo-card">
              <div className="wo-card-head">
                <div>
                  <strong className="mono">{o.receipt}</strong>
                  <div className="muted text-xs mt-1">
                    {o.customer || 'Ismsiz mijoz'}{o.phone ? ` · ${o.phone}` : ''} · {dateTime(o.created_at)}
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
                    <span className="muted">{money(i.price)} × {quantity(i.quantity)} = <strong style={{ color: 'var(--foreground)' }}>{money(i.quantity * i.price)}</strong></span>
                  </div>
                ))}
              </div>

              <div className="wo-card-foot">
                <span className="muted text-xs">Ishchi: {o.worker_name || '—'}</span>
                <span className="badge debt">Kutilmoqda</span>
              </div>

              <div className="wo-card-actions">
                <Button onClick={() => openConfirm(o)} disabled={confirm.isPending || cancel.isPending}><CircleCheck />Sotildi</Button>
                <Button variant="outline" onClick={() => doCancel(o)} disabled={confirm.isPending || cancel.isPending}><X />Bekor qilish</Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel"><Empty title="Kutilayotgan buyurtmalar yo‘q" text="Ishchilar buyurtma yuborishi bilan shu yerda chiqadi." /></section>
      )}

      {target && (
        <Modal title={`“Sotildi” — ${target.receipt}`} open onClose={() => { if (!confirm.isPending) setTarget(null); }}>
          <form onSubmit={submitConfirm}>
            <div className="payment-summary"><span>Jami summa</span><strong>{money(target.total)} so‘m</strong></div>
            <div className="segment mb-5">
              {[{ v: 'cash', t: 'Naqd' }, { v: 'card', t: 'Karta' }, { v: 'debt', t: 'Qarz' }, { v: 'mixed', t: 'Aralash' }].map((v) => (
                <Button type="button" variant="ghost" className={mode === v.v ? 'selected' : ''} key={v.v} onClick={() => changeMode(v.v)}>{v.t}</Button>
              ))}
            </div>
            <div className="form-grid">
              <label>Naqd pul (so‘m)
                <input type="number" min={0} max={target.total} step="0.01" value={cash} onChange={(e) => setCash(Number(e.target.value))} />
              </label>
              <label>Karta to‘lovi (so‘m)
                <input type="number" min={0} max={target.total} step="0.01" value={card} onChange={(e) => setCard(Number(e.target.value))} />
              </label>
              {!target.customer && (target.total - cash - card > 0) && (
                <>
                  <label className="full">Mijoz ism-familiya (qarz uchun)
                    <input name="customer_name" required />
                  </label>
                  <label>Telefon
                    <input name="customer_phone" type="tel" />
                  </label>
                  <label>To‘lov muddati
                    <input name="due_date" type="date" />
                  </label>
                </>
              )}
            </div>
            {(target.total - cash - card) > 0 && (
              <div className="warning-banner mt-4"><strong>Qarz qoldig‘i: {money(target.total - cash - card)} so‘m</strong></div>
            )}
            <p className="form-note mt-3">Tasdiqlanganda mahsulotlar ombordan tushadi va sotuv yakunlanadi.</p>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setTarget(null)} disabled={confirm.isPending}>Bekor qilish</Button>
              <SubmitButton pending={confirm.isPending} label="Sotildi deb tasdiqlash" />
            </div>
          </form>
        </Modal>
      )}
      {receiptSale && <ReceiptDialog sale={receiptSale} settings={store.settings} autoPrint onClose={() => setReceiptSale(null)} />}
    </>
  );
}

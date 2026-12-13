import { useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { CircleCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pendingSalesQuery, storeQuery, useCancelOrder, useConfirmSale } from '@/lib/store/queries';
import { money, quantity, dateTime } from '@/lib/store/domain';
import type { PendingOrder } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';
import { toast } from 'sonner';

export function WorkerOrdersPage() {
  const { data: orders } = useSuspenseQuery(pendingSalesQuery());
  const { data: store } = useSuspenseQuery(storeQuery());
  const confirm = useConfirmSale();
  const cancel = useCancelOrder();

  const [target, setTarget] = useState<PendingOrder | null>(null);
  const [mode, setMode] = useState('cash');
  const [cash, setCash] = useState(0);
  const [card, setCard] = useState(0);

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
    const debt = target.total - cash - card;
    try {
      await confirm.mutateAsync({
        order_id: target.id,
        cash, card,
        customer_name: textValue(f, 'customer_name') || (target.customer ?? null),
        customer_phone: textValue(f, 'customer_phone') || (target.phone ?? null),
        due_date: textValue(f, 'due_date') || null,
      });
      void debt;
      setTarget(null);
    } catch {}
  }

  async function doCancel(o: PendingOrder) {
    if (!window.confirm(`${o.receipt} buyurtmasini bekor qilasizmi? Omborga tegilmaydi, yozuv tarixda qoladi.`)) return;
    await cancel.mutateAsync({ order_id: o.id });
  }

  return (
    <>
      <PageHeading title="Yangi buyurtmalar" subtitle="Ishchilar yuborgan buyurtmalar. “Sotildi” bosilsa mahsulot ombordan tushadi va pul yoziladi." />
      <section className="panel">
        {orders.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Chek</th><th>Mijoz</th><th>Ishchi</th><th>Mahsulotlar</th><th>Sana</th><th className="numeric">Jami</th><th className="numeric">Amallar</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="mono">{o.receipt}</td>
                    <td>
                      {o.customer || <span className="muted">Ismsiz mijoz</span>}
                      {o.phone && <div className="muted text-xs">{o.phone}</div>}
                    </td>
                    <td>{o.worker_name || <span className="muted">—</span>}</td>
                    <td className="debt-items">
                      {o.items.map((i, idx) => (
                        <div key={idx}><strong>{i.name}</strong><span className="muted"> · {quantity(i.quantity)} {i.unit.toLowerCase()} × {money(i.price)} = {money(i.quantity * i.price)}</span></div>
                      ))}
                    </td>
                    <td className="muted">{dateTime(o.created_at)}</td>
                    <td className="numeric">{money(o.total)} <span className="muted">so‘m</span></td>
                    <td>
                      <div className="row-actions">
                        <Button size="sm" onClick={() => openConfirm(o)} disabled={confirm.isPending || cancel.isPending}><CircleCheck />Sotildi</Button>
                        <Button size="sm" variant="outline" onClick={() => doCancel(o)} disabled={confirm.isPending || cancel.isPending}><X />Bekor qilish</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty title="Kutilayotgan buyurtmalar yo‘q" text="Ishchilar buyurtma yuborishi bilan shu yerda chiqadi." />}
      </section>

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
    </>
  );
}

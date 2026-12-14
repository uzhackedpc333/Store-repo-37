import { useMemo, useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Search, Download, Plus, CircleCheck, Banknote, Trash2, History, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery, useStoreAction } from '@/lib/store/queries';
import { money, quantity, dateTime, exportCSV } from '@/lib/store/domain';
import { debtBalance, debtEvents } from '@/lib/store/debts';
import type { Customer, Debt } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';
import { DebtEntryDialog } from './debt-entry';

function initials(name: string) {
  const parts = (name || '?').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}
function statusOf(d: Debt) {
  const rem = debtBalance(d);
  if (d.sale_status === 'refunded') return { label: 'Qaytarilgan', cls: 'refunded' };
  if (rem > 0) return { label: 'Faol', cls: 'debt' };
  if (d.written_off > 0) return { label: 'Kechirilgan', cls: 'refunded' };
  return { label: 'To‘langan', cls: '' };
}

export function DebtsPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const action = useStoreAction();
  const [tab, setTab] = useState<'debts' | 'customers' | 'history'>('debts');
  const [search, setSearch] = useState('');
  const [repayDebt, setRepayDebt] = useState<Debt | null>(null);
  const [historyDebt, setHistoryDebt] = useState<Debt | null>(null);
  const [writeOffDebt, setWriteOffDebt] = useState<Debt | null>(null);
  const [debtFilter, setDebtFilter] = useState('active');
  const [customerModal, setCustomerModal] = useState<Customer | 'new' | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);

  const activeDebts = data.debts.filter((d) => debtBalance(d) > 0);
  const overdueCount = activeDebts.filter((d) => d.due_date && d.due_date < data.metrics.date).length;

  const filteredDebts = useMemo(() => data.debts.filter((d) => {
    const balance = debtBalance(d);
    if (debtFilter === 'active' && balance <= 0) return false;
    if (debtFilter === 'closed' && balance > 0) return false;
    if (debtFilter === 'overdue' && !(balance > 0 && d.due_date && d.due_date < data.metrics.date)) return false;
    const q = search.trim().toLowerCase();
    return !q || [d.customer, d.phone, d.receipt, ...d.items.map((i) => i.name)].some((v) => v.toLowerCase().includes(q));
  }), [data.debts, debtFilter, search, data.metrics.date]);

  const filteredCustomers = data.customers.filter((c) => !search.trim() || [c.name, c.phone, c.address].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  const historyQuery = search.trim().toLowerCase();
  const historyEvents = debtEvents(data.debts).filter((event) => !historyQuery || [event.customer, event.receipt, event.note, ...event.items.map((item) => item.name)].some((value) => value.toLowerCase().includes(historyQuery)));

  async function markPaid(debt: Debt) {
    const amount = debtBalance(debt);
    if (amount <= 0) return;
    if (!window.confirm(`${debt.customer} — ${money(amount)} so‘m qarz to‘liq to‘landi deb belgilansinmi?`)) return;
    try {
      await action.mutateAsync({ action: 'repayment', payload: { debt_id: debt.id, amount, method: 'cash' } });
      setHistoryDebt(null);
    } catch {}
  }

  async function submitRepayment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!repayDebt) return;
    const f = new FormData(e.currentTarget);
    try {
      await action.mutateAsync({ action: 'repayment', payload: { debt_id: repayDebt.id, amount: numberValue(f, 'amount'), method: textValue(f, 'method') } });
      setRepayDebt(null);
    } catch {}
  }

  async function submitCustomer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const id = customerModal && customerModal !== 'new' ? customerModal.id : '';
    try {
      await action.mutateAsync({ action: 'customer', payload: { id, name: textValue(f, 'name'), phone: textValue(f, 'phone'), address: textValue(f, 'address'), notes: textValue(f, 'notes') } });
      setCustomerModal(null);
    } catch {}
  }

  return (
    <div className="debts-min">
      <PageHeading title="Qarz Daftari" subtitle="Kim qancha qarzdor — bir qarashda.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('qarz-daftari', filteredDebts.map((d) => ({ Mijoz: d.customer, Telefon: d.phone, Chek: d.receipt, Mahsulotlar: d.items.map((i) => `${i.name}: ${i.quantity} ${i.unit}`).join('; '), Qarz: d.amount, Tolangan: d.paid, Kechirilgan: d.written_off, Qoldiq: debtBalance(d), Muddat: d.due_date ?? '' })))}>
          <Download size={14} /> Eksport
        </Button>
        <Button size="sm" onClick={() => setEntryOpen(true)}><Plus size={14} />Qarz qo‘shish</Button>
      </PageHeading>

      {/* Jami summa — katta, sodda */}
      <div className="debts-hero">
        <div>
          <span className="muted text-xs">Jami qarzdorlik</span>
          <strong>{money(data.metrics.outstanding_debt)} <small>so‘m</small></strong>
        </div>
        <div className="debts-hero-stats">
          <span>{activeDebts.length} ta faol{overdueCount > 0 ? ` · ${overdueCount} tasi muddati o‘tgan` : ''}</span>
          <span className="muted">Bugun: {money(data.metrics.repayments)} so‘m to‘landi · {quantity(data.customers.length)} mijoz</span>
        </div>
      </div>

      <div className="filter-bar">
        <div className="segment">
          <Button variant="ghost" className={tab === 'debts' ? 'selected' : ''} onClick={() => setTab('debts')}>Qarzlar</Button>
          <Button variant="ghost" className={tab === 'customers' ? 'selected' : ''} onClick={() => setTab('customers')}>Mijozlar</Button>
          <Button variant="ghost" className={tab === 'history' ? 'selected' : ''} onClick={() => setTab('history')}>Tarix</Button>
        </div>
        {tab === 'debts' && (
          <div className="segment">
            {([
              { v: 'active', t: 'Faol' },
              { v: 'overdue', t: 'Muddati o‘tgan' },
              { v: 'closed', t: 'Yopilgan' },
              { v: 'all', t: 'Barchasi' },
            ] as const).map((o) => (
              <Button key={o.v} variant="ghost" className={debtFilter === o.v ? 'selected' : ''} onClick={() => setDebtFilter(o.v)}>{o.t}</Button>
            ))}
          </div>
        )}
        <div className="search-field">
          <Search />
          <input aria-label="Qidirish" placeholder="Mijoz, telefon, chek…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {tab === 'customers' && <Button size="sm" variant="outline" onClick={() => setCustomerModal('new')}><Plus size={14} />Yangi mijoz</Button>}
      </div>

      {tab === 'debts' ? (
        filteredDebts.length ? (
          <div className="debts-list">
            {filteredDebts.map((d) => {
              const rem = debtBalance(d);
              const st = statusOf(d);
              const paidPct = d.amount > 0 ? Math.min(100, Math.round((d.paid / d.amount) * 100)) : 0;
              return (
                <article key={d.id} className="debt-row">
                  <span className="debt-avatar">{initials(d.customer)}</span>
                  <div className="debt-main">
                    <div className="debt-line1">
                      <button type="button" className="debt-customer" onClick={() => setHistoryDebt(d)}>{d.customer}</button>
                      <span className="muted text-xs">· {d.phone || 'telefon yo‘q'}</span>
                    </div>
                    <div className="muted text-xs debt-items-line">
                      {d.items.slice(0, 3).map((i, idx) => <span key={idx}>{i.name} {quantity(i.quantity)}{i.unit.toLowerCase()}{idx < Math.min(2, d.items.length - 1) ? ' · ' : ''}</span>)}
                      {d.items.length > 3 && <span> +{d.items.length - 3} ta</span>}
                    </div>
                    <div className="debt-progress"><i style={{ width: `${paidPct}%` }} /></div>
                    <div className="muted text-xs">
                      {d.receipt} · {dateTime(d.created_at)}{d.due_date ? ` · muddat ${d.due_date}` : ''}
                    </div>
                  </div>
                  <div className="debt-amount">
                    <strong className={rem > 0 ? 'warning-text' : 'muted'}>{money(rem)} <small>so‘m</small></strong>
                    <span className="muted text-xs">qoldiq / {money(d.amount)}</span>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </div>
                  <div className="debt-actions-min">
                    <Button variant="ghost" size="icon" title="Tafsilotlar" onClick={() => setHistoryDebt(d)}><History size={16} /></Button>
                    {rem > 0 && (
                      <>
                        <Button size="icon" variant="outline" title="To‘liq to‘landi" disabled={action.isPending} onClick={() => markPaid(d)}><CircleCheck size={16} /></Button>
                        <Button size="icon" variant="outline" title="To‘lov qabul qilish" onClick={() => setRepayDebt(d)}><Banknote size={16} /></Button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : <section className="panel"><Empty title="Qarzlar yo‘q" text="Nasiyaga sotuv qilinganda shu yerda ko‘rinadi." /></section>
      ) : tab === 'customers' ? (
        filteredCustomers.length ? (
          <div className="debts-list">
            {filteredCustomers.map((c) => (
              <article key={c.id} className="debt-row">
                <span className="debt-avatar">{initials(c.name)}</span>
                <div className="debt-main">
                  <strong>{c.name}</strong>
                  <span className="muted text-xs">{c.phone || '—'}{c.address ? ` · ${c.address}` : ''}</span>
                  {c.notes && <span className="muted text-xs">{c.notes}</span>}
                </div>
                <div className="debt-amount">
                  <strong className={c.debt > 0 ? 'warning-text' : 'muted'}>{money(c.debt)} <small>so‘m</small></strong>
                  <span className="muted text-xs">qarzdorlik</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => setCustomerModal(c)}>Tahrirlash</Button>
              </article>
            ))}
          </div>
        ) : <section className="panel"><Empty title="Mijozlar yo‘q" text="Yangi mijoz qo‘shing." /></section>
      ) : (
        historyEvents.length ? (
          <div className="debts-list">
            {historyEvents.map((event) => (
              <article key={event.id} className="debt-row">
                <span className="debt-avatar debt-avatar--sm">{initials(event.customer)}</span>
                <div className="debt-main">
                  <div className="debt-line1">
                    <strong>{event.customer}</strong>
                    <span className="muted text-xs">· {event.receipt} · {dateTime(event.at)}</span>
                  </div>
                  <span className="muted text-xs">
                    {event.kind === 'debt'
                      ? event.items.map((i) => `${i.name} ${quantity(i.quantity)}${i.unit.toLowerCase()}`).join(' · ')
                      : event.note || (event.kind === 'payment' ? (event.method === 'card' ? 'Karta orqali' : 'Naqd pul') : '—')}
                  </span>
                </div>
                <div className="debt-amount">
                  <strong className={event.kind === 'payment' ? 'positive' : ''}>{money(event.amount)} <small>so‘m</small></strong>
                  <span className={`badge ${event.kind === 'debt' ? 'debt' : event.kind === 'write_off' ? 'refunded' : ''}`}>
                    {event.kind === 'debt' ? 'Qarz yozildi' : event.kind === 'payment' ? 'To‘landi' : 'Kechirildi'}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : <section className="panel"><Empty title="Tarix bo‘sh" text="Qarz yozilganda, to‘langanda yoki kechirilganda shu yerda ko‘rinadi." /></section>
      )}

      {repayDebt && (
        <Modal title="Qarz to‘lovini qabul qilish" open onClose={() => setRepayDebt(null)}>
          <form onSubmit={submitRepayment}>
            <div className="payment-summary"><span>{repayDebt.customer} · {repayDebt.receipt}</span><strong>{money(debtBalance(repayDebt))} so‘m</strong></div>
            <div className="form-grid">
              <label>To‘lov summasi (so‘m)<input name="amount" type="number" min="0.01" max={debtBalance(repayDebt)} step="0.01" defaultValue={debtBalance(repayDebt)} required /></label>
              <label>To‘lov turi<select name="method"><option value="cash">Naqd pul</option><option value="card">Plastik karta</option></select></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setRepayDebt(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} label="Qabul qilish" /></div>
          </form>
        </Modal>
      )}

      {historyDebt && (
        <Modal title={`${historyDebt.customer} — qarz tafsilotlari`} open onClose={() => setHistoryDebt(null)} wide>
          <div className="payment-summary"><span>{historyDebt.receipt} · {historyDebt.phone}</span><strong>{money(debtBalance(historyDebt))} so‘m qoldiq</strong></div>
          {debtBalance(historyDebt) > 0 && (
            <div className="debt-actions">
              <Button onClick={() => markPaid(historyDebt)} disabled={action.isPending}><CircleCheck />Qarz to‘landi</Button>
              <Button variant="outline" disabled={action.isPending} onClick={() => { setRepayDebt(historyDebt); setHistoryDebt(null); }}><Banknote />Qismli to‘lov</Button>
              <Button variant="ghost" disabled={action.isPending} onClick={() => { setWriteOffDebt(historyDebt); setHistoryDebt(null); }}><Trash2 size={14} /> Kechirish</Button>
            </div>
          )}
          <p className="form-note mb-4">{dateTime(historyDebt.created_at)}{historyDebt.due_date && ` · Muddat: ${historyDebt.due_date}`}{historyDebt.notes && ` · ${historyDebt.notes}`}</p>
          <div className="table-wrap mb-5"><table className="data-table"><thead><tr><th>Olingan mahsulot</th><th className="numeric">Miqdor</th><th className="numeric">Narx</th><th className="numeric">Jami (so‘m)</th></tr></thead><tbody>{historyDebt.items.map((i, index) => <tr key={index}><td>{i.name}</td><td className="numeric">{quantity(i.quantity)} {i.unit}</td><td className="numeric">{money(i.price)}</td><td className="numeric">{money(i.price * i.quantity)}</td></tr>)}</tbody></table></div>
          {historyDebt.written_off > 0 && <p className="form-note mb-4">Kechirilgan: {money(historyDebt.written_off)} so‘m · {historyDebt.write_off_reason}{historyDebt.written_off_at && ` · ${dateTime(historyDebt.written_off_at)}`}</p>}
          {historyDebt.payments.length ? (
            <div className="table-wrap"><table className="data-table"><thead><tr><th>Sana</th><th>Usul</th><th className="numeric">Summa</th></tr></thead><tbody>{historyDebt.payments.map((p, i) => <tr key={i}><td className="muted">{dateTime(p.created_at)}</td><td>{p.method === 'card' ? 'Karta' : 'Naqd'}</td><td className="numeric positive">{money(p.amount)} so‘m</td></tr>)}</tbody></table></div>
          ) : <Empty title="Hali to‘lovlar yo‘q" />}
        </Modal>
      )}

      {writeOffDebt && (
        <Modal title="Qarzni kechirish" open onClose={() => setWriteOffDebt(null)}>
          <form onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try { await action.mutateAsync({ action: 'debt_write_off', payload: { debt_id: writeOffDebt.id, reason: textValue(f, 'reason') } }); setWriteOffDebt(null); } catch {}
          }}>
            <div className="payment-summary"><span>{writeOffDebt.customer}</span><strong>{money(debtBalance(writeOffDebt))} so‘m</strong></div>
            <p className="form-note mb-4">Qarz qoldig‘i kechiriladi. Pul tushumi yozilmaydi; sotuv, to‘lovlar va o‘chirish tarixi saqlanadi.</p>
            <label>Sabab<textarea name="reason" minLength={3} maxLength={500} required rows={3} /></label>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setWriteOffDebt(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} label="Qarzni kechirish" /></div>
          </form>
        </Modal>
      )}

      {entryOpen && <DebtEntryDialog products={data.products} customers={data.customers} onClose={() => setEntryOpen(false)} />}

      {customerModal && (
        <Modal title={customerModal === 'new' ? 'Yangi mijoz' : 'Mijozni tahrirlash'} open onClose={() => setCustomerModal(null)}>
          <form onSubmit={submitCustomer}>
            <div className="form-grid">
              <label className="full">Ism-familiya<input name="name" defaultValue={customerModal === 'new' ? '' : customerModal.name} required /></label>
              <label>Telefon<input name="phone" type="tel" defaultValue={customerModal === 'new' ? '' : customerModal.phone} /></label>
              <label>Manzil<input name="address" defaultValue={customerModal === 'new' ? '' : customerModal.address} /></label>
              <label className="full">Izoh<textarea name="notes" rows={2} defaultValue={customerModal === 'new' ? '' : customerModal.notes} /></label>
            </div>
            <div className="form-actions"><Button type="button" variant="outline" onClick={() => setCustomerModal(null)}>Bekor qilish</Button><SubmitButton pending={action.isPending} /></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

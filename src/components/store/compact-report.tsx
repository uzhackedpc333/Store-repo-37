import { useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Download, Printer, CalendarRange, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery } from '@/lib/store/queries';
import { localDate, money, quantity, exportCSV } from '@/lib/store/domain';
import type { Metrics } from '@/lib/store/types';
import { SalesChart } from './charts';

type Preset = 'day' | 'week' | 'month' | 'year' | 'custom';

function addDays(iso: string, delta: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + delta);
  return localDate(d);
}
function diffDays(a: string, b: string): number {
  return Math.round((new Date(b + 'T00:00:00').getTime() - new Date(a + 'T00:00:00').getTime()) / 86400000);
}
function sumTrend(trend: Metrics[], from: string, to: string) {
  const rows = trend.filter((d) => d.date >= from && d.date <= to);
  const sum = (k: keyof Metrics) => rows.reduce((s, d) => s + (Number(d[k]) || 0), 0);
  return {
    rows,
    revenue: sum('revenue'), received: sum('received'), cash: sum('cash'), card: sum('card'),
    new_debt: sum('new_debt'), repayments: sum('repayments'), cost: sum('cost'),
    expenses: sum('expenses'), gross_profit: sum('gross_profit'), net_profit: sum('net_profit'),
    sale_count: sum('sale_count'), sold_quantity: sum('sold_quantity'), discount: sum('discount'),
  };
}
function pctDelta(cur: number, prev: number): number | null {
  if (!prev) return null;
  return Math.round(((cur - prev) / Math.abs(prev)) * 100);
}
function DeltaBadge({ value }: { value: number | null }) {
  if (value === null) return <span className="muted text-xs">—</span>;
  if (value > 0) return <span className="delta up"><TrendingUp size={12} />+{value}%</span>;
  if (value < 0) return <span className="delta down"><TrendingDown size={12} />{value}%</span>;
  return <span className="delta flat"><Minus size={12} />0%</span>;
}

/** Ixcham dashboard hisobot paneli: davr + KPI + taqqoslash + to‘lov ulushi + eksport. */
export function CompactReport() {
  const today = localDate();
  const [preset, setPreset] = useState<Preset>('month');
  const [from, setFrom] = useState(addDays(today, -29));
  const [to, setTo] = useState(today);

  const days = Math.max(1, diffDays(from, to) + 1);
  const prevFrom = addDays(from, -days);
  const prevTo = addDays(to, -days);
  const span = Math.min(days * 2, 732);
  const { data } = useSuspenseQuery(storeQuery(to, span));

  const totals = useMemo(() => sumTrend(data.trend, from, to), [data.trend, from, to]);
  const prev = useMemo(() => sumTrend(data.trend, prevFrom, prevTo), [data.trend, prevFrom, prevTo]);

  const bestDay = useMemo(() => {
    let best: Metrics | null = null;
    for (const d of totals.rows) if (!best || d.revenue > best.revenue) best = d;
    return best;
  }, [totals.rows]);
  const avgCheck = totals.sale_count > 0 ? Math.round(totals.revenue / totals.sale_count) : 0;
  const payTotal = totals.cash + totals.card + totals.new_debt;
  const payShare = (v: number) => (payTotal > 0 ? Math.round((v / payTotal) * 100) : 0);

  function applyPreset(p: Preset) {
    setPreset(p);
    if (p === 'day') { setFrom(today); setTo(today); }
    else if (p === 'week') { setFrom(addDays(today, -6)); setTo(today); }
    else if (p === 'month') { setFrom(addDays(today, -29)); setTo(today); }
    else if (p === 'year') { setFrom(addDays(today, -364)); setTo(today); }
  }

  function exportRange() {
    exportCSV(`hisobot-${from}_${to}`, totals.rows.map((d) => ({
      Sana: d.date, Savdo: d.revenue, Tushum: d.received, Naqd: d.cash, Karta: d.card,
      'Yangi qarz': d.new_debt, 'Qarz to‘lovlari': d.repayments, Tannarx: d.cost,
      Xarajat: d.expenses, Yalpi_foyda: d.gross_profit, Sof_foyda: d.net_profit,
      Sotuvlar: d.sale_count, 'Sotilgan mahsulot': d.sold_quantity,
    })));
  }

  const kpis = [
    { label: 'Jami savdo', value: `${money(totals.revenue)} so‘m`, delta: pctDelta(totals.revenue, prev.revenue) },
    { label: 'Sof foyda', value: `${money(totals.net_profit)} so‘m`, delta: pctDelta(totals.net_profit, prev.net_profit), positive: totals.net_profit >= 0 },
    { label: 'Sotuvlar soni', value: `${quantity(totals.sale_count)} ta`, delta: pctDelta(totals.sale_count, prev.sale_count) },
    { label: 'O‘rtacha chek', value: `${money(avgCheck)} so‘m`, delta: null },
  ];

  return (
    <section className="panel compact-report">
      <div className="table-title">
        <h2 className="flex items-center gap-2"><CalendarRange size={15} /> Hisobot</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportRange}><Download size={14} /> Yuklab olish</Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer size={14} /> Chop etish</Button>
        </div>
      </div>

      <div className="compact-report-controls">
        <div className="segment">
          {([
            { v: 'day', t: 'Kunlik' },
            { v: 'week', t: 'Haftalik' },
            { v: 'month', t: 'Oylik' },
            { v: 'year', t: 'Yillik' },
            { v: 'custom', t: 'Istalgan vaqt' },
          ] as { v: Preset; t: string }[]).map((o) => (
            <Button key={o.v} variant="ghost" className={preset === o.v ? 'selected' : ''} onClick={() => applyPreset(o.v)}>{o.t}</Button>
          ))}
        </div>
        {preset === 'custom' && (
          <div className="flex items-center gap-2 flex-wrap">
            <input type="date" aria-label="Boshlanish sanasi" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
            <span className="muted">→</span>
            <input type="date" aria-label="Tugash sanasi" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} />
            <span className="count-text">{days} kun</span>
          </div>
        )}
        <span className="muted text-xs">{from} — {to} · oldingi davr bilan taqqoslanadi</span>
      </div>

      <div className="compact-report-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="compact-kpi">
            <span>{k.label}</span>
            <div className="compact-kpi-row">
              <strong className={k.positive === false ? 'negative' : k.positive ? 'positive' : undefined}>{k.value}</strong>
              <DeltaBadge value={k.delta} />
            </div>
          </div>
        ))}
      </div>

      <div className="compact-report-chart">
        <SalesChart data={totals.rows} />
      </div>

      <div className="compact-report-split">
        <div className="compact-pay">
          <h4>To‘lovlar tarkibi</h4>
          {[
            { label: 'Naqd', v: totals.cash, cls: 'pay-cash' },
            { label: 'Karta', v: totals.card, cls: 'pay-card' },
            { label: 'Qarz', v: totals.new_debt, cls: 'pay-debt' },
          ].map((p) => (
            <div key={p.label} className="pay-row">
              <span>{p.label}</span>
              <div className="pay-bar"><i className={p.cls} style={{ width: `${payShare(p.v)}%` }} /></div>
              <strong>{money(p.v)}</strong>
              <small className="muted">{payShare(p.v)}%</small>
            </div>
          ))}
        </div>
        <div className="compact-best">
          <h4>Eng yaxshi kun</h4>
          {bestDay ? (
            <>
              <strong>{bestDay.date}</strong>
              <span>{money(bestDay.revenue)} so‘m savdo · {quantity(bestDay.sale_count)} ta sotuv</span>
              <span className="muted">Sof foyda: {money(bestDay.net_profit)} so‘m</span>
            </>
          ) : <span className="muted">Ma’lumot yo‘q</span>}
        </div>
      </div>

      <div className="compact-report-totals">
        <div><span>Jami savdo</span><strong>{money(totals.revenue)} so‘m</strong></div>
        <div><span>Tushum</span><strong>{money(totals.received)} so‘m</strong></div>
        <div><span>Naqd / Karta</span><strong>{money(totals.cash)} / {money(totals.card)}</strong></div>
        <div><span>Yangi qarz</span><strong>{money(totals.new_debt)} so‘m</strong></div>
        <div><span>Qarz to‘lovlari</span><strong>{money(totals.repayments)} so‘m</strong></div>
        <div><span>Tannarx</span><strong>{money(totals.cost)} so‘m</strong></div>
        <div><span>Xarajatlar</span><strong>{money(totals.expenses)} so‘m</strong></div>
        <div><span>Yalpi foyda</span><strong className="positive">{money(totals.gross_profit)} so‘m</strong></div>
        <div><span>Sof foyda</span><strong className={totals.net_profit >= 0 ? 'positive' : 'negative'}>{money(totals.net_profit)} so‘m</strong></div>
        <div><span>Chegirmalar</span><strong>{money(totals.discount)} so‘m</strong></div>
        <div><span>Sotuvlar</span><strong>{quantity(totals.sale_count)} ta</strong></div>
        <div><span>Sotilgan mahsulot</span><strong>{quantity(totals.sold_quantity)} birlik</strong></div>
      </div>
    </section>
  );
}

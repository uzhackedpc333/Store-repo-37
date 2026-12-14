import { useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Download, Printer, CalendarRange } from 'lucide-react';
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
    sale_count: sum('sale_count'), sold_quantity: sum('sold_quantity'),
  };
}

/** Ixcham dashboard hisobot paneli: davr tanlash + grafik + CSV yuklab olish. */
export function CompactReport() {
  const today = localDate();
  const [preset, setPreset] = useState<Preset>('month');
  const [from, setFrom] = useState(addDays(today, -29));
  const [to, setTo] = useState(today);

  const days = Math.max(1, diffDays(from, to) + 1);
  const { data } = useSuspenseQuery(storeQuery(to, Math.min(days, 366)));

  const totals = useMemo(() => sumTrend(data.trend, from, to), [data.trend, from, to]);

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
      Tannarx: d.cost, Xarajat: d.expenses, Yalpi_foyda: d.gross_profit, Sof_foyda: d.net_profit,
      Sotuvlar: d.sale_count,
    })));
  }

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
      </div>

      <div className="compact-report-chart">
        <SalesChart data={totals.rows} />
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
        <div><span>Sotuvlar</span><strong>{quantity(totals.sale_count)} ta</strong></div>
        <div><span>Sotilgan mahsulot</span><strong>{quantity(totals.sold_quantity)} birlik</strong></div>
      </div>
    </section>
  );
}

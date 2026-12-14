import { useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  Search, Eye, Shield, ArrowRight, Clock, User, Hash, Layers,
  ShoppingCart, ClipboardList, HandCoins, Warehouse, Wallet, Package, Settings as SettingsIcon,
  CircleCheck, CircleX, X, Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery } from '@/lib/store/queries';
import { dateTimeFull, timeAgo, exportCSV } from '@/lib/store/domain';
import { Empty, Modal, PageHeading } from './common';
import type { StoreData } from '@/lib/store/types';

type AuditRow = StoreData['audit'][number];

const actionLabel: Record<string, string> = {
  product: 'Mahsulot saqlandi',
  archive: 'Arxiv holati o‘zgardi',
  movement: 'Ombor harakati',
  sale: 'Sotuv yakunlandi',
  refund: 'Sotuv qaytarildi',
  customer: 'Mijoz saqlandi',
  debt_entry: 'Qarz yozildi',
  repayment: 'Qarz to‘lovi',
  debt_write_off: 'Qarz kechirildi',
  expense: 'Xarajat kiritildi',
  other_income: 'Boshqa daromad',
  supplier: 'Ta’minotchi saqlandi',
  purchase: 'Xarid qabul qilindi',
  supplier_payment: 'Ta’minotchiga to‘lov',
  category: 'Kategoriya qo‘shildi',
  settings: 'Sozlamalar yangilandi',
  read_notifications: 'Bildirishnomalar o‘qildi',
  report: 'Kunlik hisobot tasdiqlandi',
  pending_order: 'Ishchi buyurtmasi keldi',
  confirm_order: 'Buyurtma sotildi',
  cancel_order: 'Buyurtma bekor qilindi',
  confirm_sale: 'Sotuv tasdiqlandi',
  cancel_sale: 'Sotuv bekor qilindi',
  delete_product: 'Mahsulot o‘chirildi',
  reset_all: 'Sayt reset qilindi',
};

const GROUP_META: Record<string, { icon: typeof ShoppingCart; cls: string }> = {
  Savdo: { icon: ShoppingCart, cls: 'audit-g-sale' },
  Buyurtmalar: { icon: ClipboardList, cls: 'audit-g-order' },
  Qarzlar: { icon: HandCoins, cls: 'audit-g-debt' },
  Ombor: { icon: Warehouse, cls: 'audit-g-stock' },
  Moliya: { icon: Wallet, cls: 'audit-g-finance' },
  Mahsulotlar: { icon: Package, cls: 'audit-g-product' },
  Sozlamalar: { icon: SettingsIcon, cls: 'audit-g-settings' },
};

const actionGroup: Record<string, string> = {
  product: 'Mahsulotlar', archive: 'Mahsulotlar', delete_product: 'Mahsulotlar',
  sale: 'Savdo', refund: 'Savdo', confirm_sale: 'Savdo', cancel_sale: 'Savdo',
  pending_order: 'Buyurtmalar', confirm_order: 'Buyurtmalar', cancel_order: 'Buyurtmalar',
  debt_entry: 'Qarzlar', repayment: 'Qarzlar', debt_write_off: 'Qarzlar', customer: 'Qarzlar',
  movement: 'Ombor', purchase: 'Ombor',
  expense: 'Moliya', other_income: 'Moliya', supplier: 'Moliya', supplier_payment: 'Moliya',
  category: 'Sozlamalar', settings: 'Sozlamalar', read_notifications: 'Sozlamalar', report: 'Sozlamalar', reset_all: 'Sozlamalar',
};

function groupOf(action: string) { return actionGroup[action] ?? 'Boshqalar'; }
function labelOf(action: string) { return actionLabel[action] ?? action; }
function groupMeta(g: string) { return GROUP_META[g] ?? { icon: Layers, cls: 'audit-g-other' }; }
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function fmtVal(v: unknown): string {
  if (v === undefined) return '—';
  if (v === null) return '∅';
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}
function diffRows(before: unknown, after: unknown): { key: string; from: string; to: string }[] {
  if (!isRecord(before) || !isRecord(after)) return [];
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  const rows: { key: string; from: string; to: string }[] = [];
  for (const k of keys) {
    const sa = fmtVal(before[k]); const sb = fmtVal(after[k]);
    if (sa !== sb) rows.push({ key: k, from: sa, to: sb });
  }
  return rows;
}
function initials(name?: string | null) {
  const s = (name || '?').trim();
  return s.slice(0, 1).toUpperCase();
}

export function AuditPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('all');
  const [selected, setSelected] = useState<AuditRow | null>(null);

  const stats = useMemo(() => {
    const byGroup = new Map<string, number>();
    const byActor = new Map<string, number>();
    let today = 0;
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    for (const row of data.audit) {
      byGroup.set(groupOf(row.action), (byGroup.get(groupOf(row.action)) ?? 0) + 1);
      const who = row.actor_name || 'Noma’lum';
      byActor.set(who, (byActor.get(who) ?? 0) + 1);
      if (new Date(row.created_at).getTime() >= dayStart.getTime()) today++;
    }
    return { byGroup, byActor, today, total: data.audit.length };
  }, [data.audit]);

  const groups = useMemo(() => Array.from(new Set(data.audit.map((r) => groupOf(r.action)))).sort(), [data.audit]);

  const items = data.audit.filter((row) => {
    if (group !== 'all' && groupOf(row.action) !== group) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [labelOf(row.action), row.action, row.entity_id ?? '', row.actor_name ?? ''].some((v) => v.toLowerCase().includes(q));
  });

  const diffs = selected ? diffRows(selected.before_data, selected.after_data) : [];

  return (
    <>
      <PageHeading title="Audit jurnali" subtitle="Tizimda bajarilgan barcha muhim amallar — kim, qachon va nima o‘zgardi.">
        <Button variant="outline" size="sm" onClick={() => exportCSV('audit-jurnali', items.map((r) => ({
          Amal: labelOf(r.action), Guruh: groupOf(r.action), Kim: r.actor_name ?? '',
          'Yozuv ID': r.entity_id ?? '', Sana: r.created_at,
        })))}>
          <Download /> Eksport
        </Button>
      </PageHeading>

      {/* Statistika */}
      <div className="kpi-grid audit-stats">
        <div className="panel kpi">
          <div className="kpi-title">Jami yozuvlar<span className="metric-icon"><Shield size={15} /></span></div>
          <div className="kpi-value">{stats.total}</div>
          <div className="kpi-foot"><Clock size={11} />Tarix to‘liq saqlanadi</div>
        </div>
        <div className="panel kpi">
          <div className="kpi-title">Bugun<span className="metric-icon blue"><Clock size={15} /></span></div>
          <div className="kpi-value">{stats.today}</div>
          <div className="kpi-foot">Bugungi amallar soni</div>
        </div>
        <div className="panel kpi">
          <div className="kpi-title">Foydalanuvchilar<span className="metric-icon violet"><User size={15} /></span></div>
          <div className="kpi-value">{stats.byActor.size}</div>
          <div className="kpi-foot">{Array.from(stats.byActor.entries()).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n, c]) => `${n}: ${c}`).join(' · ') || '—'}</div>
        </div>
        <div className="panel kpi">
          <div className="kpi-title">Amal turlari<span className="metric-icon amber"><Layers size={15} /></span></div>
          <div className="kpi-value">{stats.byGroup.size}</div>
          <div className="kpi-foot">{Array.from(stats.byGroup.entries()).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n, c]) => `${n}: ${c}`).join(' · ') || '—'}</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Audit qidiruvi" placeholder="Amal, foydalanuvchi yoki yozuv ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="segment audit-groups">
          {[{ id: 'all', label: 'Barchasi' }, ...groups.map((g) => ({ id: g, label: g }))].map((tab) => (
            <Button key={tab.id} variant="ghost" className={group === tab.id ? 'selected' : ''} onClick={() => setGroup(tab.id)}>
              {tab.label}
              {tab.id !== 'all' && stats.byGroup.get(tab.id) ? <span className="audit-group-count">{stats.byGroup.get(tab.id)}</span> : null}
            </Button>
          ))}
        </div>
        <div className="filter-spacer" />
        <span className="count-text">{items.length} ta yozuv</span>
      </div>

      <section className="panel audit-panel">
        {items.length ? (
          <div className="audit-timeline">
            {items.map((row) => {
              const g = groupOf(row.action);
              const meta = groupMeta(g);
              const Icon = meta.icon;
              return (
                <button key={row.id} type="button" className="audit-row" onClick={() => setSelected(row)}>
                  <span className={`audit-icon ${meta.cls}`}><Icon size={17} /></span>
                  <span className="audit-row-main">
                    <strong>{labelOf(row.action)}</strong>
                    <small className="muted">
                      <span className="audit-actor">{row.actor_name || 'Noma’lum'}</span> · {dateTimeFull(row.created_at)} · {timeAgo(row.created_at)}
                    </small>
                  </span>
                  <span className={`badge audit-badge ${meta.cls}`}>{g}</span>
                  <Eye size={15} className="audit-eye" />
                </button>
              );
            })}
          </div>
        ) : (
          <Empty title="Audit yozuvlari topilmadi" text="Savdo, ombor va moliya operatsiyalari avtomatik qayd etiladi." />
        )}
      </section>

      {selected && (
        <Modal title={labelOf(selected.action)} open onClose={() => setSelected(null)} wide>
          <div className="grid gap-4">
            <div className="audit-detail-head">
              <span className={`audit-icon ${groupMeta(groupOf(selected.action)).cls}`}><Shield size={20} /></span>
              <div>
                <strong>{labelOf(selected.action)}</strong>
                <small className="muted">{groupOf(selected.action)} · {dateTimeFull(selected.created_at)} ({timeAgo(selected.created_at)})</small>
              </div>
            </div>

            <div className="audit-meta-grid">
              <div><span><User size={11} /> Kim bajardi</span><strong>{selected.actor_name || 'Noma’lum foydalanuvchi'}</strong></div>
              <div><span><Hash size={11} /> Yozuv ID</span><strong className="mono">{selected.entity_id || '—'}</strong></div>
              <div><span><Clock size={11} /> Vaqt</span><strong>{timeAgo(selected.created_at)}</strong></div>
            </div>

            {diffs.length > 0 ? (
              <div>
                <div className="mb-1.5 text-xs text-muted-foreground flex items-center gap-2"><CircleCheck size={13} /> O‘zgarishlar ({diffs.length} ta maydon)</div>
                <div className="table-wrap">
                  <table className="data-table audit-diff">
                    <thead><tr><th>Maydon</th><th>Avval</th><th>Keyin</th></tr></thead>
                    <tbody>
                      {diffs.map((d) => (
                        <tr key={d.key}>
                          <td className="mono">{d.key}</td>
                          <td className="audit-from">{d.from}</td>
                          <td className="audit-to">{d.to} <ArrowRight size={12} className="audit-arrow" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-1.5 text-xs text-muted-foreground">Ma’lumot</div>
                <pre className="audit-json">{JSON.stringify(selected.after_data ?? selected.before_data ?? {}, null, 2)}</pre>
              </div>
            )}

            {selected.before_data != null && diffs.length > 0 && (
              <details>
                <summary className="audit-raw-summary">To‘liq ma’lumot (xom JSON)</summary>
                <div className="grid gap-3 mt-2">
                  <div><div className="mb-1.5 text-xs text-muted-foreground">Avvalgi holat</div><pre className="audit-json">{JSON.stringify(selected.before_data, null, 2)}</pre></div>
                  <div><div className="mb-1.5 text-xs text-muted-foreground">Yangi holat</div><pre className="audit-json">{JSON.stringify(selected.after_data, null, 2)}</pre></div>
                </div>
              </details>
            )}

            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}><X size={14} /> Yopish</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

import { useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Search, Eye, Shield, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeQuery } from '@/lib/store/queries';
import { dateTimeFull, timeAgo } from '@/lib/store/domain';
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

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function diffRows(before: unknown, after: unknown): { key: string; from: string; to: string }[] {
  if (!isRecord(before) || !isRecord(after)) return [];
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  const rows: { key: string; from: string; to: string }[] = [];
  for (const k of keys) {
    const a = before[k]; const b = after[k];
    const sa = a === undefined ? '—' : typeof a === 'object' ? JSON.stringify(a) : String(a);
    const sb = b === undefined ? '—' : typeof b === 'object' ? JSON.stringify(b) : String(b);
    if (sa !== sb) rows.push({ key: k, from: sa, to: sb });
  }
  return rows;
}

export function AuditPage() {
  const { data } = useSuspenseQuery(storeQuery());
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('all');
  const [selected, setSelected] = useState<AuditRow | null>(null);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const row of data.audit) set.add(groupOf(row.action));
    return Array.from(set).sort();
  }, [data.audit]);

  const items = data.audit.filter((row) => {
    if (group !== 'all' && groupOf(row.action) !== group) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [labelOf(row.action), row.action, row.entity_id ?? '', row.actor_name ?? ''].some((v) => v.toLowerCase().includes(q));
  });

  const diffs = selected ? diffRows(selected.before_data, selected.after_data) : [];

  return (
    <>
      <PageHeading title="Audit jurnali" subtitle="Tizimda bajarilgan barcha muhim amallar — kim, qachon va nima o‘zgardi." />

      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Audit qidiruvi" placeholder="Amal, foydalanuvchi yoki yozuv ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="segment">
          {[{ id: 'all', label: 'Barchasi' }, ...groups.map((g) => ({ id: g, label: g }))].map((tab) => (
            <Button key={tab.id} variant="ghost" className={group === tab.id ? 'selected' : ''} onClick={() => setGroup(tab.id)}>{tab.label}</Button>
          ))}
        </div>
        <div className="filter-spacer" />
        <span className="count-text">{items.length} ta yozuv</span>
      </div>

      <section className="panel">
        {items.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Amal</th>
                  <th>Kim</th>
                  <th>Yozuv ID</th>
                  <th>Vaqt</th>
                  <th className="numeric">Tafsilot</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className="activity-label">
                        <Shield />
                        {labelOf(row.action)}
                      </span>
                      <span className="badge muted" style={{ marginLeft: 6, fontSize: 9 }}>{groupOf(row.action)}</span>
                    </td>
                    <td>{row.actor_name || <span className="muted">Noma’lum</span>}</td>
                    <td className="mono muted">{row.entity_id ? row.entity_id.slice(0, 8) : '—'}</td>
                    <td className="muted" title={dateTimeFull(row.created_at)}>{timeAgo(row.created_at)}</td>
                    <td className="numeric">
                      <button type="button" className="audit-detail-btn" onClick={() => setSelected(row)} aria-label="Tafsilotlarni ko‘rish">
                        <Eye size={15} /> Ko‘rish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Audit yozuvlari topilmadi" text="Savdo, ombor va moliya operatsiyalari avtomatik qayd etiladi." />
        )}
      </section>

      {selected && (
        <Modal title={labelOf(selected.action)} open onClose={() => setSelected(null)} wide>
          <div className="grid gap-4">
            <div className="audit-meta-grid">
              <div><span>Amal</span><strong>{labelOf(selected.action)}</strong></div>
              <div><span>Guruh</span><strong>{groupOf(selected.action)}</strong></div>
              <div><span>Kim bajardi</span><strong>{selected.actor_name || 'Noma’lum foydalanuvchi'}</strong></div>
              <div><span>Yozuv ID</span><strong className="mono">{selected.entity_id || '—'}</strong></div>
              <div><span>Vaqt</span><strong>{dateTimeFull(selected.created_at)}</strong></div>
              <div><span>Nisbiy</span><strong>{timeAgo(selected.created_at)}</strong></div>
            </div>

            {diffs.length > 0 ? (
              <div>
                <div className="mb-1.5 text-xs text-muted-foreground">O‘zgarishlar ({diffs.length})</div>
                <div className="table-wrap">
                  <table className="data-table audit-diff">
                    <thead><tr><th>Maydon</th><th>Avval</th><th>Keyin</th></tr></thead>
                    <tbody>
                      {diffs.map((d) => (
                        <tr key={d.key}>
                          <td className="mono">{d.key}</td>
                          <td className="audit-from">{d.from}</td>
                          <td className="audit-to">{d.to}</td>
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
                <summary className="audit-raw-summary">To‘liq ma’lumot (xom)</summary>
                <div className="grid gap-3 mt-2">
                  <div><div className="mb-1.5 text-xs text-muted-foreground">Avvalgi holat</div><pre className="audit-json">{JSON.stringify(selected.before_data, null, 2)}</pre></div>
                  <div><div className="mb-1.5 text-xs text-muted-foreground">Yangi holat</div><pre className="audit-json">{JSON.stringify(selected.after_data, null, 2)}</pre></div>
                </div>
              </details>
            )}

            <div className="form-note flex items-center gap-2">
              <ArrowRight size={13} /> Tafsilot: {selected.action} · ID: <span className="mono">{selected.id}</span>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

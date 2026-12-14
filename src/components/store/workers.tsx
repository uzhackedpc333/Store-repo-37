import { useMemo, useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Eye, EyeOff, Pencil, Plus, Trash2, UserPlus, Users, Search, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pendingSalesQuery, useCreateWorker, useDeleteWorker, useUpdateWorker, workersQuery } from '@/lib/store/queries';
import type { WorkerInfo } from '@/lib/store/types';
import { Empty, Modal, PageHeading, SubmitButton, textValue } from './common';
import { toast } from 'sonner';

function initials(name: string, email: string) {
  const s = (name || email || '?').trim();
  const parts = s.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '?';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase();
}
function prettyLogin(email: string) {
  return email.replace(/@worker\.store\.local$/i, '');
}

export function WorkersPage() {
  const { data: workers } = useSuspenseQuery(workersQuery());
  const { data: pendingOrders = [] } = useSuspenseQuery(pendingSalesQuery());
  const createWorker = useCreateWorker();
  const updateWorker = useUpdateWorker();
  const deleteWorker = useDeleteWorker();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<WorkerInfo | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [showEditPw, setShowEditPw] = useState(false);
  const [search, setSearch] = useState('');

  const pendingByWorker = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of pendingOrders) {
      const key = o.worker_name || '';
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return m;
  }, [pendingOrders]);

  const shown = workers.filter((w) => {
    const q = search.trim().toLowerCase();
    return !q || [w.display_name, w.email, prettyLogin(w.email)].some((v) => v.toLowerCase().includes(q));
  });

  async function submitCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = textValue(f, 'password');
    if (password.length < 4) { toast.error('Parol kamida 4 ta belgidan iborat bo‘lishi kerak'); return; }
    if (password !== textValue(f, 'confirm')) { toast.error('Parollar bir xil emas'); return; }
    try {
      await createWorker.mutateAsync({
        login: textValue(f, 'login'),
        password,
        display_name: textValue(f, 'display_name') || null,
      });
      setCreating(false);
      e.currentTarget.reset();
    } catch {}
  }

  async function submitEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const f = new FormData(e.currentTarget);
    const password = textValue(f, 'password');
    if (password && password.length < 4) { toast.error('Parol kamida 4 ta belgidan iborat bo‘lishi kerak'); return; }
    try {
      await updateWorker.mutateAsync({
        id: editing.id,
        login: textValue(f, 'login') || null,
        password: password || null,
        display_name: textValue(f, 'display_name'),
      });
      setEditing(null);
    } catch {}
  }

  async function remove(w: WorkerInfo) {
    if (!window.confirm(`${w.display_name || w.email} ishchisini o‘chirasizmi? Bu akkaunt bilan kirish yopiladi.`)) return;
    await deleteWorker.mutateAsync({ id: w.id });
  }

  return (
    <>
      <PageHeading title="Ishchilar" subtitle="Ishchi akkauntlari — qo'shish, tahrirlash va o'chirish.">
        <Button size="sm" onClick={() => setCreating(true)}><UserPlus />Ishchi qo'shish</Button>
      </PageHeading>

      <div className="kpi-grid workers-stats">
        <div className="panel kpi">
          <div className="kpi-title">Ishchilar soni<span className="metric-icon"><Users size={15} /></span></div>
          <div className="kpi-value">{workers.length}</div>
          <div className="kpi-foot">Faol akkauntlar</div>
        </div>
        <div className="panel kpi">
          <div className="kpi-title">Kutilayotgan buyurtmalar<span className="metric-icon amber"><ClipboardList size={15} /></span></div>
          <div className="kpi-value">{pendingOrders.length}</div>
          <div className="kpi-foot">Tasdiqlash kutilmoqda</div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-field">
          <Search />
          <input aria-label="Ishchi qidirish" placeholder="Ism yoki login bo'yicha qidirish…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <span className="count-text">{shown.length} ta ishchi</span>
      </div>

      {shown.length ? (
        <div className="workers-grid">
          {shown.map((w) => {
            const pending = pendingByWorker.get(w.display_name || '') ?? 0;
            return (
              <article key={w.id} className="panel worker-card">
                <div className="worker-card-head">
                  <span className="worker-avatar">{initials(w.display_name, w.email)}</span>
                  <div className="worker-card-main">
                    <strong>{w.display_name || 'Ismsiz ishchi'}</strong>
                    <small className="muted mono">{prettyLogin(w.email)}</small>
                    <small className="muted">{w.email}</small>
                  </div>
                  <span className="badge">Ishchi</span>
                </div>

                <div className="worker-card-meta">
                  <span className="muted text-xs flex items-center gap-1"><ClipboardList size={12} /> {pending} ta kutilayotgan buyurtma</span>
                  <span className="muted text-xs">Faqat buyurtma sahifasini ko‘radi</span>
                </div>

                <div className="worker-card-actions">
                  <Button variant="outline" size="sm" onClick={() => setEditing(w)}><Pencil size={14} /> Tahrirlash</Button>
                  <Button variant="outline" size="sm" className="worker-delete" disabled={deleteWorker.isPending} onClick={() => remove(w)}><Trash2 size={14} /> O‘chirish</Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="panel"><Empty title="Hali ishchilar yo‘q" text="Birinchi ishchini qo‘shish uchun “Ishchi qo'shish” tugmasini bosing." /></section>
      )}

      <section className="panel workers-help">
        <div className="table-title"><h2>Qanday ishlaydi?</h2></div>
        <div className="workers-help-grid">
          <div><strong>1 · Akkaunt yarating</strong><p className="muted">Login (username yoki email), parol va ism yozing — ishchi shu bilan kiradi.</p></div>
          <div><strong>2 · Ishchi buyurtma yig‘adi</strong><p className="muted">Faqat “+” tugmasi, skaner va miqdor tanlash — boshqa sahifalarni ko‘rmaydi.</p></div>
          <div><strong>3 · Siz tasdiqlaysiz</strong><p className="muted">“Yangi buyurtmalar”dan “Sotildi” bossangiz — ombor tushadi, pul yoziladi, chek chiqadi.</p></div>
        </div>
        <p className="form-note">
          Ishchi faqat buyurtma yig‘ish sahifasini ko‘radi. Login — username (masalan <span className="mono">ishchi1</span>) yoki to‘liq email. Parolni siz belgilaysiz.
        </p>
      </section>

      {creating && (
        <Modal title="Yangi ishchi" open onClose={() => { if (!createWorker.isPending) setCreating(false); }}>
          <form onSubmit={submitCreate}>
            <div className="form-grid">
              <label className="full">Login (username yoki email)
                <input name="login" placeholder="ishchi1 yoki u@gmail.com" autoComplete="off" required />
              </label>
              <label className="full">Parol
                <div className="password-input">
                  <input name="password" type={showPw ? 'text' : 'password'} autoComplete="new-password" minLength={4} required />
                  <Button type="button" variant="ghost" size="icon" aria-label={showPw ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff /> : <Eye />}</Button>
                </div>
              </label>
              <label className="full">Parolni takrorlang
                <input name="confirm" type="password" autoComplete="new-password" minLength={4} required />
              </label>
              <label className="full">Ism-familiya (ixtiyoriy)
                <input name="display_name" placeholder="Masalan: Ali Valiyev" />
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setCreating(false)} disabled={createWorker.isPending}>Bekor qilish</Button>
              <SubmitButton pending={createWorker.isPending} label="Yaratish" />
            </div>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Ishchini tahrirlash" open onClose={() => { if (!updateWorker.isPending) setEditing(null); }}>
          <form onSubmit={submitEdit}>
            <div className="form-grid">
              <label className="full">Login (username yoki email)
                <input name="login" defaultValue={editing.email} autoComplete="off" required />
              </label>
              <label className="full">Yangi parol (bo‘sh qolsa o‘zgarmaydi)
                <div className="password-input">
                  <input name="password" type={showEditPw ? 'text' : 'password'} autoComplete="new-password" minLength={4} />
                  <Button type="button" variant="ghost" size="icon" aria-label={showEditPw ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} onClick={() => setShowEditPw(!showEditPw)}>{showEditPw ? <EyeOff /> : <Eye />}</Button>
                </div>
              </label>
              <label className="full">Ism-familiya
                <input name="display_name" defaultValue={editing.display_name} />
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={updateWorker.isPending}>Bekor qilish</Button>
              <SubmitButton pending={updateWorker.isPending} label="Saqlash" />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

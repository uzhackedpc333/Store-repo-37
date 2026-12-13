import { useEffect, useState, type FormEvent } from 'react';
import { applyAppearance, clampFontScale, DEFAULT_FONT_SCALE, FONT_SCALES, MAX_FONT_SCALE, MIN_FONT_SCALE, previewFontScale, readAppearance, type ThemeMode } from '@/lib/store/appearance';
import { LANGUAGES, setLanguage, useLanguage, useT } from '@/lib/store/i18n';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Store, User, LockKeyhole, Plus, Tag, Palette, RotateCcw, Moon, Sun, Languages, Users, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ownerProfileQuery, storeQuery, useCreateWorker, useDeleteWorker, useStoreAction, useUpdateWorker, useUpdateOwnerProfile, workersQuery } from '@/lib/store/queries';
import type { WorkerInfo } from '@/lib/store/types';
import { changeOwnerPassword } from '@/lib/store/store.functions';
import { supabase } from '@/integrations/supabase/client';
import { Modal, PageHeading, SubmitButton, numberValue, textValue } from './common';

export function SettingsPage({ email }: { email: string }) {
  const { data } = useSuspenseQuery(storeQuery());
  const { data: profile } = useSuspenseQuery(ownerProfileQuery());
  const { data: workers } = useSuspenseQuery(workersQuery());
  const action = useStoreAction();
  const saveProfile = useUpdateOwnerProfile();
  const createWorker = useCreateWorker();
  const updateWorker = useUpdateWorker();
  const deleteWorker = useDeleteWorker();
  const updatePassword = useServerFn(changeOwnerPassword);
  const [newCategory, setNewCategory] = useState('');
  const [pwPending, setPwPending] = useState(false);
  const [workerCreateOpen, setWorkerCreateOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<WorkerInfo | null>(null);
  const [workerShowPw, setWorkerShowPw] = useState(false);

  const s = data.settings;
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [fontScale, setFontScale] = useState(DEFAULT_FONT_SCALE);
  useEffect(() => { const a = readAppearance(); setTheme(a.theme); setFontScale(a.fontScale); }, []);
  function updateAppearance(t: ThemeMode, f: number) { setTheme(t); setFontScale(f); applyAppearance(t, f); }
  const lang = useLanguage();
  const tr = useT();
  // Font size is previewed live; it is saved only when the owner confirms it.
  const [pendingScale, setPendingScale] = useState<number | null>(null);
  const [customText, setCustomText] = useState('');
  const [asking, setAsking] = useState(false);
  const shownScale = pendingScale ?? fontScale;
  function proposeScale(f: number) { const v = clampFontScale(f); setPendingScale(v); previewFontScale(v); setAsking(true); }
  function confirmScale(keep: boolean) {
    if (keep && pendingScale !== null) updateAppearance(theme, pendingScale);
    else previewFontScale(fontScale);
    setPendingScale(null); setCustomText(''); setAsking(false);
  }

  async function submitStore(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const units = textValue(f, 'units').split(',').map((v) => v.trim()).filter(Boolean);
    const expenseCategories = textValue(f, 'expense_categories').split(',').map((v) => v.trim()).filter(Boolean);
    await action.mutateAsync({
      action: 'settings',
      payload: {
        name: textValue(f, 'name'),
        address: textValue(f, 'address'),
        phone: textValue(f, 'phone'),
        min_stock: Math.max(0, numberValue(f, 'min_stock')),
        label_size: textValue(f, 'label_size'),
        units: units.length ? units : s.units,
        expense_categories: expenseCategories.length ? expenseCategories : s.expense_categories,
      },
    });
  }

  async function addCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    try {
      await action.mutateAsync({ action: 'category', payload: { name } });
      setNewCategory('');
    } catch {}
  }

  async function submitProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await saveProfile.mutateAsync({
      display_name: textValue(f, 'display_name'),
      preferences: {
        default_period: Number(f.get('default_period')) || 7,
        compact_tables: f.get('compact_tables') === 'on',
        sound_on_scan: f.get('sound_on_scan') === 'on',
      },
    });
  }

  async function submitCreateWorker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = textValue(f, 'password');
    if (password.length < 4) { toast.error('Parol kamida 4 ta belgidan iborat bo‘lishi kerak'); return; }
    if (password !== textValue(f, 'confirm')) { toast.error('Parollar bir xil emas'); return; }
    try {
      await createWorker.mutateAsync({ login: textValue(f, 'login'), password, display_name: textValue(f, 'display_name') || null });
      setWorkerCreateOpen(false);
      e.currentTarget.reset();
    } catch {}
  }

  async function submitUpdateWorker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingWorker) return;
    const f = new FormData(e.currentTarget);
    const password = textValue(f, 'password');
    if (password && password.length < 4) { toast.error('Parol kamida 4 ta belgidan iborat bo‘lishi kerak'); return; }
    try {
      await updateWorker.mutateAsync({
        id: editingWorker.id,
        login: textValue(f, 'login') || null,
        password: password || null,
        display_name: textValue(f, 'display_name'),
      });
      setEditingWorker(null);
    } catch {}
  }

  async function removeWorker(w: WorkerInfo) {
    if (!window.confirm(`${w.display_name || w.email} ishchisini o‘chirasizmi? Bu akkaunt bilan kirish yopiladi.`)) return;
    await deleteWorker.mutateAsync({ id: w.id });
  }

  async function submitPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    const current = String(f.get('current') ?? '');
    const password = String(f.get('password') ?? '');
    const confirm = String(f.get('confirm') ?? '');
    if (password.length < 4) {
      toast.error('Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak');
      return;
    }
    if (password !== confirm) {
      toast.error('Yangi parollar bir xil emas');
      return;
    }
    setPwPending(true);
    try {
      await updatePassword({ data: { current, password } });
      const { error: reloginError } = await supabase.auth.signInWithPassword({ email, password });
      if (reloginError) await supabase.auth.refreshSession();
      toast.success('Parol muvaffaqiyatli yangilandi');
      formEl.reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Parolni yangilab bo‘lmadi');
    } finally {
      setPwPending(false);
    }
  }

  return (
    <>
      <PageHeading title="Sozlamalar va profil" subtitle="Do‘kon ma’lumotlari, kategoriyalar, egasi profili va xavfsizlik." />

      <div className="settings-layout">
        <div className="grid gap-6">
          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><Store size={15} /> Do‘kon ma’lumotlari</h2>
              <small>Chek va yorliqlarda ko‘rinadi</small>
            </div>
            <form onSubmit={submitStore}>
              <div className="form-grid">
                <label className="full">Do‘kon nomi<input name="name" defaultValue={s.name} required /></label>
                <label>Telefon raqam<input name="phone" defaultValue={s.phone} placeholder="+998 90 123 45 67" /></label>
                <label>Manzil<input name="address" defaultValue={s.address} placeholder="Toshkent sh., ..." /></label>
                <label>Standart minimal zaxira<input name="min_stock" type="number" min="0" step="1" defaultValue={s.min_stock} required /></label>
                <label>Standart yorliq o‘lchami
                  <select name="label_size" defaultValue={s.label_size}>
                    {['40x30', '50x30', '58x40', '60x40'].map((sz) => (
                      <option key={sz} value={sz}>{sz.replace('x', ' × ')} mm</option>
                    ))}
                  </select>
                </label>
                <label className="full">O‘lchov birliklari (vergul bilan)<input name="units" defaultValue={s.units.join(', ')} required /></label>
                <label className="full">Xarajat toifalari (vergul bilan)<input name="expense_categories" defaultValue={s.expense_categories.join(', ')} required /></label>
              </div>
              <div className="form-actions">
                <SubmitButton pending={action.isPending} label="Sozlamalarni saqlash" />
              </div>
            </form>
          </section>

          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><Tag size={15} /> Mahsulot kategoriyalari</h2>
              <small>{data.categories.length} ta kategoriya</small>
            </div>
            <div className="setting-categories">
              {data.categories.length ? data.categories.map((c) => <span key={c.id} className="badge">{c.name}</span>) : <span className="muted text-xs">Hali kategoriyalar qo‘shilmagan</span>}
            </div>
            <form className="mt-4 flex gap-2" onSubmit={addCategory}>
              <input aria-label="Yangi kategoriya nomi" placeholder="Yangi kategoriya nomi…" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} required />
              <Button type="submit" size="sm" disabled={action.isPending}><Plus /> Qo‘shish</Button>
            </form>
          </section>
        </div>

        <div className="grid gap-6 content-start">
          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><Palette size={15} /> Ko‘rinish</h2>
              <small>Shu qurilmada saqlanadi</small>
            </div>
            <div className="grid gap-4">
              <div className="grid gap-2"><span className="muted text-xs flex items-center gap-1"><Languages size={13} />{tr('Til')}</span>
                <div className="appearance-options">
                  {LANGUAGES.map((l) => <Button key={l.value} type="button" variant="outline" size="sm" className={lang === l.value ? 'selected' : ''} onClick={() => setLanguage(l.value)}>{l.label}</Button>)}
                </div>
              </div>
              <div className="grid gap-2"><span className="muted text-xs">{tr('Mavzu')}</span>
                <div className="appearance-options">
                  <Button type="button" variant="outline" size="sm" className={theme === 'dark' ? 'selected' : ''} onClick={() => updateAppearance('dark', fontScale)}><Moon />{tr('Qorong‘i')}</Button>
                  <Button type="button" variant="outline" size="sm" className={theme === 'light' ? 'selected' : ''} onClick={() => updateAppearance('light', fontScale)}><Sun />{tr('Yorug‘ (oq)')}</Button>
                </div>
              </div>
              <div className="grid gap-2"><span className="muted text-xs">{tr('Shrift o‘lchami')}: {Math.round(shownScale * 100)}%</span>
                <div className="appearance-options">
                  {FONT_SCALES.map((f) => <Button key={f} type="button" variant="outline" size="sm" className={shownScale === f ? 'selected' : ''} onClick={() => proposeScale(f)}>{Math.round(f * 100)}%{f === DEFAULT_FONT_SCALE ? ` (${tr('standart')})` : ''}</Button>)}
                </div>
                <span className="muted text-xs mt-2">{tr('Maxsus')} ({Math.round(MIN_FONT_SCALE * 100)}–{Math.round(MAX_FONT_SCALE * 100)}%)</span>
                <div className="flex items-center gap-3">
                  <input type="range" aria-label="Shrift o‘lchami slider" className="flex-1" min={MIN_FONT_SCALE * 100} max={MAX_FONT_SCALE * 100} step={1} value={Math.round(shownScale * 100)} onChange={(e) => { const v = Number(e.target.value) / 100; setPendingScale(v); previewFontScale(v); }} onPointerUp={() => setAsking(true)} onKeyUp={() => setAsking(true)} />
                  <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); if (customText) proposeScale(Number(customText) / 100); }}>
                    <input aria-label="Maxsus shrift foizi" type="number" min={MIN_FONT_SCALE * 100} max={MAX_FONT_SCALE * 100} step={1} placeholder={String(Math.round(shownScale * 100))} value={customText} onChange={(e) => setCustomText(e.target.value)} style={{ width: 80 }} />
                    <span className="muted text-xs">%</span>
                    <Button type="submit" size="sm" variant="outline" disabled={!customText}>OK</Button>
                  </form>
                </div>
              </div>
              <div><Button type="button" variant="ghost" size="sm" onClick={() => { setPendingScale(null); setCustomText(''); updateAppearance('dark', DEFAULT_FONT_SCALE); setLanguage('uz'); }}><RotateCcw />{tr('Standartga qaytarish')}</Button></div>
            </div>
          </section>
          {asking && pendingScale !== null && <Modal title="Shrift o‘lchami yoqdimi?" open onClose={() => confirmScale(false)}>
            <p className="form-note">{Math.round(pendingScale * 100)}%</p>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => confirmScale(false)}>{tr('Yo‘q')}</Button>
              <Button type="button" onClick={() => confirmScale(true)}>{tr('Ha')}</Button>
            </div>
          </Modal>}

          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><User size={15} /> Do‘kon egasi profili</h2>
              <small>SUPERADMIN</small>
            </div>
            <form onSubmit={submitProfile}>
              <div className="form-grid">
                <label className="full">Ism / ko‘rinadigan nom<input name="display_name" defaultValue={profile.display_name} minLength={2} maxLength={80} required /></label>
                <label className="full">Kirish emaili<input value={email} disabled /></label>
                <label className="full">Standart tahlil davri
                  <select name="default_period" defaultValue={String(profile.preferences.default_period)}>
                    <option value="7">Oxirgi 7 kun</option>
                    <option value="30">Oxirgi 30 kun</option>
                    <option value="90">Oxirgi 90 kun</option>
                  </select>
                </label>
                <label className="checkbox-label full"><input type="checkbox" name="sound_on_scan" defaultChecked={profile.preferences.sound_on_scan} /> Skaner ovozli tasdig‘i</label>
                <label className="checkbox-label full"><input type="checkbox" name="compact_tables" defaultChecked={profile.preferences.compact_tables} /> Ixcham jadval ko‘rinishi</label>
              </div>
              <div className="form-actions">
                <SubmitButton pending={saveProfile.isPending} label="Profilni saqlash" />
              </div>
            </form>
          </section>

          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><Users size={15} /> Ishchilar</h2>
              <small>{workers.length} ta akkaunt</small>
            </div>
            <p className="form-note mb-3">Ishchi faqat buyurtma yig‘ish sahifasini ko‘radi. Login — username (masalan <span className="mono">ishchi1</span>) yoki to‘liq email. Parolni admin belgilaydi.</p>
            {workers.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Ism-familiya</th><th>Login</th><th className="numeric">Amallar</th></tr></thead>
                  <tbody>
                    {workers.map((w) => (
                      <tr key={w.id}>
                        <td><strong>{w.display_name || '—'}</strong></td>
                        <td className="mono muted">{w.email}</td>
                        <td className="numeric">
                          <div className="row-actions">
                            <Button variant="ghost" size="icon" title="Tahrirlash" aria-label={`${w.email}ni tahrirlash`} onClick={() => setEditingWorker(w)}><Pencil /></Button>
                            <Button variant="ghost" size="icon" title="O‘chirish" aria-label={`${w.email}ni o‘chirish`} disabled={deleteWorker.isPending} onClick={() => removeWorker(w)}><Trash2 /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="form-note">Hali ishchilar yo‘q.</p>}
            <div className="form-actions">
              <Button type="button" onClick={() => setWorkerCreateOpen(true)}><Plus /> Ishchi qo‘shish</Button>
            </div>
          </section>

          <section className="panel panel-body">
            <div className="section-top">
              <h2 className="flex items-center gap-2"><LockKeyhole size={15} /> Parolni o‘zgartirish</h2>
              <small>Kamida 4 ta belgi</small>
            </div>
            <form onSubmit={submitPassword}>
              <div className="form-grid">
                <label className="full">Joriy parol<input name="current" type="password" autoComplete="current-password" required /></label>
                <label className="full">Yangi parol<input name="password" type="password" autoComplete="new-password" minLength={4} required /></label>
                <label className="full">Yangi parolni takrorlang<input name="confirm" type="password" autoComplete="new-password" minLength={4} required /></label>
              </div>
              <div className="form-actions">
                <SubmitButton pending={pwPending} label="Parolni yangilash" />
              </div>
            </form>
          </section>
        </div>
      </div>

      {workerCreateOpen && (
        <Modal title="Yangi ishchi" open onClose={() => setWorkerCreateOpen(false)}>
          <form onSubmit={submitCreateWorker}>
            <div className="form-grid">
              <label className="full">Login (username yoki email)
                <input name="login" placeholder="ishchi1 yoki u@gmail.com" autoComplete="off" required />
              </label>
              <label className="full">Parol
                <div className="password-input">
                  <input name="password" type={workerShowPw ? 'text' : 'password'} autoComplete="new-password" minLength={4} required />
                  <Button type="button" variant="ghost" size="icon" aria-label={workerShowPw ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} onClick={() => setWorkerShowPw(!workerShowPw)}>{workerShowPw ? <EyeOff /> : <Eye />}</Button>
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
              <Button type="button" variant="outline" onClick={() => setWorkerCreateOpen(false)} disabled={createWorker.isPending}>Bekor qilish</Button>
              <SubmitButton pending={createWorker.isPending} label="Yaratish" />
            </div>
          </form>
        </Modal>
      )}

      {editingWorker && (
        <Modal title="Ishchini tahrirlash" open onClose={() => setEditingWorker(null)}>
          <form onSubmit={submitUpdateWorker}>
            <div className="form-grid">
              <label className="full">Login (username yoki email)
                <input name="login" defaultValue={editingWorker.email} autoComplete="off" required />
              </label>
              <label className="full">Yangi parol (bo‘sh qolsa o‘zgarmaydi)
                <input name="password" type="password" autoComplete="new-password" minLength={4} />
              </label>
              <label className="full">Ism-familiya
                <input name="display_name" defaultValue={editingWorker.display_name} />
              </label>
            </div>
            <div className="form-actions">
              <Button type="button" variant="outline" onClick={() => setEditingWorker(null)} disabled={updateWorker.isPending}>Bekor qilish</Button>
              <SubmitButton pending={updateWorker.isPending} label="Saqlash" />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
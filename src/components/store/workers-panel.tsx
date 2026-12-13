import { useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateWorker, useDeleteWorker, useUpdateWorker, workersQuery } from '@/lib/store/queries';
import type { WorkerInfo } from '@/lib/store/types';
import { Modal, SubmitButton, textValue } from './common';
import { toast } from 'sonner';

/**
 * Ishchilarni boshqarish paneli (sidebar "Ishchilar" tugmasidan ochiladi):
 * ro'yxat, qo'shish, tahrirlash (login/parol/ism) va o'chirish.
 */
export function WorkersPanel({ onClose }: { onClose: () => void }) {
  const { data: workers } = useSuspenseQuery(workersQuery());
  const createWorker = useCreateWorker();
  const updateWorker = useUpdateWorker();
  const deleteWorker = useDeleteWorker();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<WorkerInfo | null>(null);
  const [showPw, setShowPw] = useState(false);
  const [showEditPw, setShowEditPw] = useState(false);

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
    <Modal title="Ishchilar" open onClose={onClose} wide>
      <p className="form-note mb-3">
        Ishchi faqat buyurtma yig‘ish sahifasini ko‘radi. Login — username (masalan <span className="mono">ishchi1</span>) yoki to‘liq email. Parolni siz belgilaysiz.
      </p>

      {workers.length ? (
        <div className="table-wrap mb-4">
          <table className="data-table">
            <thead><tr><th>Ism-familiya</th><th>Login</th><th className="numeric">Amallar</th></tr></thead>
            <tbody>
              {workers.map((w) => (
                <tr key={w.id}>
                  <td><strong>{w.display_name || '—'}</strong></td>
                  <td className="mono muted">{w.email}</td>
                  <td className="numeric">
                    <div className="row-actions">
                      <Button variant="ghost" size="icon" title="Tahrirlash" aria-label={`${w.email}ni tahrirlash`} onClick={() => setEditing(w)}><Pencil /></Button>
                      <Button variant="ghost" size="icon" title="O‘chirish" aria-label={`${w.email}ni o‘chirish`} disabled={deleteWorker.isPending} onClick={() => remove(w)}><Trash2 /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="form-note mb-4">Hali ishchilar yo‘q. Birinchi ishchini qo‘shing.</p>}

      {!creating && (
        <div className="form-actions">
          <Button type="button" variant="outline" onClick={onClose}>Yopish</Button>
          <Button type="button" onClick={() => setCreating(true)}><Plus /> Ishchi qo‘shish</Button>
        </div>
      )}

      {creating && (
        <form onSubmit={submitCreate} className="mt-2">
          <h3 style={{ marginBottom: 10 }}>Yangi ishchi</h3>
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
      )}

      {editing && (
        <form onSubmit={submitEdit} className="mt-2">
          <h3 style={{ marginBottom: 10 }}>Ishchini tahrirlash</h3>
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
      )}
    </Modal>
  );
}

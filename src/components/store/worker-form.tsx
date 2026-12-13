import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateWorker } from '@/lib/store/queries';
import { Modal, SubmitButton, textValue } from './common';
import { toast } from 'sonner';

/** Ishchi yaratish modali — sidebar tugmasidan va Settings panelidan ishlatiladi. */
export function CreateWorkerModal({ onClose }: { onClose: () => void }) {
  const createWorker = useCreateWorker();
  const [showPw, setShowPw] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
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
      onClose();
    } catch {}
  }

  return (
    <Modal title="Yangi ishchi" open onClose={onClose}>
      <form onSubmit={submit}>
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
          <Button type="button" variant="outline" onClick={onClose} disabled={createWorker.isPending}>Bekor qilish</Button>
          <SubmitButton pending={createWorker.isPending} label="Yaratish" />
        </div>
      </form>
    </Modal>
  );
}

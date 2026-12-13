// Ishchi login: "ishchi1" username ham, "u@gmail.com" email ham qabul qilinadi.
// Username bo'lsa @worker.store.local domeniga uzaytiriladi (bitta resolver —
// login ekrani va admin yaratishi bir xil qoidani ishlatadi).
export const WORKER_EMAIL_DOMAIN = '@worker.store.local';

export function resolveLogin(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Loginni kiriting');
  if (trimmed.startsWith('@')) throw new Error('Login noto‘g‘ri');
  return trimmed.includes('@') ? trimmed : `${trimmed}${WORKER_EMAIL_DOMAIN}`;
}

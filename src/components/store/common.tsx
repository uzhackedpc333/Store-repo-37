import { useEffect, useState, type ReactNode } from 'react';
import { Package, CalendarDays, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { money, quantity, stockStatus, statusText } from '@/lib/store/domain';
import type { Product } from '@/lib/store/types';
import { useT } from '@/lib/store/i18n';

// Mahsulot rasmlari keshi: path -> signed URL (30 daqiqa amal qiladi).
// Sahifalararo VA refreshdan keyin ham qayta ishlatiladi (localStorage):
// rasm avval bo'sh ikonka bo'lib ko'rinib, keyin paydo bo'lmaydi.
const THUMB_KEY = 'store-thumb-urls-v1';
const THUMB_TTL_MS = 25 * 60_000;

type ThumbEntry = { url: string; exp: number };
const thumbCache = new Map<string, string>();
const thumbInflight = new Map<string, Promise<string>>();

function readPersistedThumbs(): Record<string, ThumbEntry> {
  try {
    const raw = localStorage.getItem(THUMB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ThumbEntry>;
    const now = Date.now();
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.url === 'string' && v.exp > now) thumbCache.set(k, v.url);
      else delete parsed[k];
    }
    return parsed;
  } catch { return {}; }
}

function persistThumb(path: string, url: string) {
  try {
    const all = readPersistedThumbs();
    all[path] = { url, exp: Date.now() + THUMB_TTL_MS };
    localStorage.setItem(THUMB_KEY, JSON.stringify(all));
  } catch { /* private mode — xotira keshi yetarli */ }
}

// Birinchi renderdan oldin ham keshta bo'lishi uchun darhol o'qish.
readPersistedThumbs();

function loadThumb(path: string): Promise<string> {
  const cached = thumbCache.get(path);
  if (cached) return Promise.resolve(cached);
  const pending = thumbInflight.get(path);
  if (pending) return pending;
  const task = supabase.storage.from('product-images')
    .createSignedUrl(path, 1800, { transform: { width: 200, height: 200, resize: 'cover' } })
    .then(({ data }) => {
      thumbInflight.delete(path);
      if (!data?.signedUrl) return '';
      thumbCache.set(path, data.signedUrl);
      persistThumb(path, data.signedUrl);
      return data.signedUrl;
    })
    .catch(() => { thumbInflight.delete(path); return ''; });
  thumbInflight.set(path, task);
  return task;
}
export function Currency({ value }: { value: number }) { return <>{money(value)} <small>so‘m</small></>; }
export function Empty({ title = 'Hozircha ma’lumot yo‘q', text, children }: { title?: string; text?: string; children?: ReactNode }) { const t = useT(); return <div className="empty-state"><Package/><strong>{t(title)}</strong>{text && <p>{t(text)}</p>}{children}</div>; }
export function ProductThumb({ path }: { path?: string | null | undefined }) { const [url, setUrl] = useState(() => (path ? thumbCache.get(path) ?? '' : '')); useEffect(() => { let active = true; if (!path) { setUrl(''); return; } const cached = thumbCache.get(path); if (cached) { setUrl(cached); return; } loadThumb(path).then((u) => { if (active && u) setUrl(u); }); return () => { active = false; }; }, [path]); return url ? <img className="product-thumbnail" src={url} alt="Mahsulot" loading="lazy" decoding="async"/> : <span className="product-thumbnail"><Package/></span>; }
export function ProductCell({ product }: { product: Product }) { const smallest = stockStatus(product.stock, product.min_stock); return <div className="product-cell"><ProductThumb path={product.image_path}/><div className="product-cell-info"><strong title={product.name}>{product.name}</strong><small>{product.sku} · {product.category || 'Boshqa'}{smallest !== 'ok' && <span className={`product-cell-flag ${smallest}`}>{stockStatus(product.stock, product.min_stock) === 'out' ? 'Tugagan' : 'Kam qolgan'}</span>}</small></div></div>; }
export function StockBadge({ product }: { product: Pick<Product, 'stock' | 'min_stock'> }) { const status = stockStatus(product.stock, product.min_stock); return <span className={`badge ${status}`}>{statusText[status]}</span>; }
export function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) { const t = useT(); return <div className="page-heading"><div><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div>{children && <div className="heading-actions">{children}</div>}</div>; }
export function DateControl({ value, onChange }: { value: string; onChange: (value: string) => void }) { return <div className="date-control"><CalendarDays size={14}/><input aria-label="Hisobot sanasi" type="date" value={value} onChange={e => onChange(e.target.value)}/></div>; }
export function Modal({ title, open, onClose, children, wide = false, lock = false }: { title: string; open: boolean; onClose: () => void; children: ReactNode; wide?: boolean; lock?: boolean }) { const t = useT(); return <Dialog open={open} onOpenChange={v => { if (!v && !lock) onClose(); }}><DialogContent className={`max-h-[92dvh] overflow-y-auto${wide ? ' sm:max-w-2xl' : ''}`} onInteractOutside={lock ? (e) => e.preventDefault() : undefined} onEscapeKeyDown={lock ? (e) => e.preventDefault() : undefined}><DialogTitle>{t(title)}</DialogTitle><DialogDescription className="sr-only">{title}</DialogDescription>{children}</DialogContent></Dialog>; }
export function SubmitButton({ pending, label = 'Saqlash' }: { pending: boolean; label?: string }) { const t = useT(); return <Button type="submit" disabled={pending}>{pending && <LoaderCircle className="spinner"/>}{t(label)}</Button>; }
export function Loading() { return <div className="page"><div className="kpi-grid">{[0,1,2,3].map(i => <div key={i} className="skeleton"/>)}</div><div className="skeleton skeleton-chart"/></div>; }
export const textValue = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
export const numberValue = (form: FormData, key: string) => Number(form.get(key) ?? 0);
export function ProductOptions({ products }: { products: Product[] }) { return <><option value="">Mahsulotni tanlang</option>{products.filter(p => !p.archived).map(p => <option key={p.id} value={p.id}>{p.name} ({quantity(p.stock)} {p.unit.toLowerCase()})</option>)}</>; }

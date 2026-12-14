import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { resolveLogin } from './login';
import type { WorkerInfo, PendingOrder, MyOrder, WorkerProduct } from './types';

// Ishchi akkauntlari va pending buyurtmalar uchun server funksiyalar.
// Baza tomoni: sql/worker_orders.sql. Barcha admin amallari serverda
// superadmin tekshiruvidan o'tadi; ishchi amallari RPC ichida tekshiriladi.

type RpcClient = {
  rpc: (fn: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
};

async function assertOwner(context: { supabase: unknown; userId: string }) {
  const { data: role, error } = await (context.supabase as RpcClient).rpc('has_role', { _user_id: context.userId, _role: 'superadmin' });
  if (error || !role) throw new Error('Kirish taqiqlangan');
}

function friendlyAuthError(message: string): string {
  if (/already.*registered|already.*exists|duplicate/i.test(message)) return 'Bu login allaqachon band';
  if (/at least (\d+) characters/i.test(message)) {
    const min = message.match(/at least (\d+) characters/i)?.[1] ?? '6';
    return `Parol kamida ${min} ta belgidan iborat bo‘lishi kerak`;
  }
  if (/invalid email|invalid.*format/i.test(message)) return 'Login (email) noto‘g‘ri formatda';
  return message;
}

function toWorkerInfo(u: { id: string; email?: string; user_metadata?: Record<string, unknown> }): WorkerInfo {
  return {
    id: u.id,
    email: u.email ?? '',
    display_name: typeof u.user_metadata?.['display_name'] === 'string' ? (u.user_metadata['display_name'] as string) : '',
  };
}

export const listWorkers = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertOwner(context);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) throw new Error(friendlyAuthError(error.message));
  return data.users
    .filter((u) => u.app_metadata?.['store_role'] === 'worker')
    .map(toWorkerInfo);
});

export const createWorker = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  login: z.string().trim().min(1).max(120),
  password: z.string().min(4, 'Parol kamida 4 ta belgidan iborat bo‘lishi kerak'),
  display_name: z.string().trim().max(80).nullish(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const email = resolveLogin(data.login);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: data.password,
    email_confirm: true,
    app_metadata: { store_role: 'worker', must_change_password: false },
    user_metadata: { display_name: data.display_name ?? '' },
  });
  if (error || !created.user) throw new Error(friendlyAuthError(error?.message ?? 'Ishchi yaratilmadi'));
  // Trigger `create_owner_profile` profiles qatorini avtomatik yaratadi —
  // shuning uchun insert emas, upsert (bo'lmasa yaratadi, bor bo'lsa yangilaydi).
  const { error: profileError } = await supabaseAdmin.from('profiles').upsert({
    id: created.user.id,
    display_name: data.display_name ?? '',
  }, { onConflict: 'id' });
  if (profileError) throw new Error(profileError.message);
  return { id: created.user.id, email };
});

export const updateWorker = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  id: z.string().uuid(),
  login: z.string().trim().min(1).max(120).nullish(),
  password: z.string().min(4, 'Parol kamida 4 ta belgidan iborat bo‘lishi kerak').nullish(),
  display_name: z.string().trim().max(80).nullish(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const patch: Record<string, unknown> = {};
  if (data.login) patch['email'] = resolveLogin(data.login);
  if (data.password) patch['password'] = data.password;
  if (data.display_name !== undefined && data.display_name !== null) patch['user_metadata'] = { display_name: data.display_name };
  const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, patch);
  if (error) throw new Error(friendlyAuthError(error.message));
  if (data.display_name !== undefined && data.display_name !== null) {
    const { error: profileError } = await supabaseAdmin.from('profiles').update({ display_name: data.display_name }).eq('id', data.id);
    if (profileError) throw new Error(profileError.message);
  }
  return { ok: true };
});

export const deleteWorker = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  id: z.string().uuid(),
})).handler(async ({ context, data }) => {
  await assertOwner(context);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.auth.admin.deleteUser(data.id);
  if (error) throw new Error(friendlyAuthError(error.message));
  return { ok: true };
});

// Yangi RPC'lar generated turlarda yo'q — debtEntry uslubida kengaytirilgan chaqiruv.

export const getWorkerProducts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const client = context.supabase as unknown as RpcClient;
  const { data, error } = await client.rpc('worker_products');
  if (error) throw new Error(error.message);
  return (data ?? []) as WorkerProduct[];
});

export const prepareSale = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  key: z.string().uuid(),
  customer_name: z.string().trim().max(160).nullish(),
  customer_phone: z.string().trim().max(40).nullish(),
  items: z.array(z.object({
    product_id: z.string().uuid(),
    quantity: z.number().positive(),
  })).min(1),
})).handler(async ({ data, context }) => {
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_prepare_order', { p_data: data });
  if (error) throw new Error(error.message);
  return result as { id: string } | null;
});

export const getMyOrders = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const client = context.supabase as unknown as RpcClient;
  const { data, error } = await client.rpc('store_worker_orders', { p_actor_id: context.userId });
  if (error) throw new Error(error.message);
  return (data ?? []) as MyOrder[];
});

export const getPendingSales = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data, error } = await client.rpc('store_pending_orders');
  if (error) throw new Error(error.message);
  return (data ?? []) as PendingOrder[];
});

export const confirmSale = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  order_id: z.string().uuid(),
  cash: z.number().min(0),
  card: z.number().min(0),
  customer_name: z.string().trim().max(160).nullish(),
  customer_phone: z.string().trim().max(40).nullish(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
  notes: z.string().trim().max(500).nullish(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_confirm_order', { p_data: data });
  if (error) throw new Error(error.message);
  return result as { id: string } | null;
});

export const cancelOrder = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  order_id: z.string().uuid(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_cancel_order', { p_order_id: data.order_id });
  if (error) throw new Error(error.message);
  return result as { id: string } | null;
});

// Mahsulotni doimiy o'chirish (faqat superadmin) — bog'liq tarix bilan birga,
// to'liq nusxa audit_logs ga yoziladi (store_delete_product).
export const deleteProduct = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  product_id: z.string().uuid(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_delete_product', { p_product_id: data.product_id });
  if (error) throw new Error(error.message);
  return result as { id: string } | null;
});

// Bir nechta mahsulotni bitta tranzaksiyada o'chirish (store_delete_products).
export const deleteProducts = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  product_ids: z.array(z.string().uuid()).min(1),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_delete_products', { p_ids: data.product_ids });
  if (error) throw new Error(error.message);
  return result as { deleted: number } | null;
});

// Yangi buyurtma bildirishnomalari (faqat superadmin).
export interface OrderNotification {
  id: string; order_id: string; message: string; read_at: string | null; created_at: string;
  receipt: string | null; total: number | null; worker_name: string | null;
}

export const getOrderNotifications = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data, error } = await client.rpc('store_order_notifications');
  if (error) throw new Error(error.message);
  return (data ?? []) as OrderNotification[];
});

export const markOrderNotificationsRead = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  id: z.string().uuid().nullish(),
})).handler(async ({ data, context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { error } = await client.rpc('store_mark_order_notifications_read', { p_id: data.id ?? null });
  if (error) throw new Error(error.message);
  return { ok: true };
});

// SAYTNI TO'LIQ RESET (faqat superadmin) — barcha tarix o'chadi.
export const resetAll = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await assertOwner(context);
  const client = context.supabase as unknown as RpcClient;
  const { data: result, error } = await client.rpc('store_reset_all');
  if (error) throw new Error(error.message);
  return result as { ok: boolean } | null;
});

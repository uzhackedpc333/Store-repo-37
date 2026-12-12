import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2, UserRound, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { money, quantity } from '@/lib/store/domain';
import { useDebtEntry } from '@/lib/store/queries';
import type { Customer, Product } from '@/lib/store/types';
import { Modal, SubmitButton } from './common';

interface Line {
  id: string;
  product_id: string;
  quantity: string;
  price: string;
}

const emptyLine = (): Line => ({ id: crypto.randomUUID(), product_id: '', quantity: '1', price: '' });

/**
 * Qarz daftariga to‘g‘ridan-to‘g‘ri yozuv qo‘shish: mijozni tanlash yoki yangi
 * mijoz yaratish, mahsulotlarni o‘lchov birligi bilan tanlash va kelishilgan
 * narxni yozish. Saqlanganda ombordan chiqim bo‘ladi va qarz yozuvi paydo bo‘ladi.
 */
export function DebtEntryDialog({ products, customers, onClose }: { products: Product[]; customers: Customer[]; onClose: () => void }) {
  const entry = useDebtEntry();
  const [lines, setLines] = useState<Line[]>([emptyLine()]);
  const [customerId, setCustomerId] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  const [creatingCustomer, setCreatingCustomer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const available = useMemo(() => products.filter((product) => !product.archived), [products]);
  const productById = useMemo(() => new Map(available.map((product) => [product.id, product])), [available]);
  const selectedCustomer = customers.find((customer) => customer.id === customerId) ?? null;

  const query = customerQuery.trim().toLowerCase();
  const matches = (query ? customers.filter((customer) => [customer.name, customer.phone].some((value) => value.toLowerCase().includes(query))) : customers).slice(0, 6);

  const total = lines.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.price) || 0), 0);

  function updateLine(id: string, patch: Partial<Line>) {
    setLines((old) => old.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function pickProduct(id: string, productId: string) {
    const product = productById.get(productId);
    updateLine(id, { product_id: productId, price: product ? String(product.selling_price) : '' });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!customerId && !newName.trim()) {
      setError('Mijozni tanlang yoki yangi mijoz ismini kiriting');
      return;
    }
    const items = lines
      .filter((line) => line.product_id)
      .map((line) => ({ product_id: line.product_id, quantity: Number(line.quantity), price: Number(line.price) }));
    if (!items.length) {
      setError('Kamida bitta mahsulot tanlang');
      return;
    }
    if (items.some((item) => !(item.quantity > 0))) {
      setError('Miqdor noldan katta bo‘lishi kerak');
      return;
    }
    if (items.some((item) => !(item.price >= 0))) {
      setError('Narx noto‘g‘ri kiritilgan');
      return;
    }
    try {
      await entry.mutateAsync({
        key: crypto.randomUUID(),
        customer_id: customerId || null,
        customer_name: customerId ? null : newName.trim(),
        customer_phone: customerId ? null : newPhone.trim() || null,
        due_date: dueDate || null,
        notes: notes.trim() || null,
        items,
      });
      onClose();
    } catch {
      // Xato xabari useDebtEntry orqali toast sifatida chiqadi.
    }
  }

  return (
    <Modal title="Qarz qo‘shish" open onClose={() => { if (!entry.isPending) onClose(); }}>
      <form className="debt-form" onSubmit={submit}>
        <div className="debt-form-body">
        <div className="form-grid mb-4">
          <div className="full">
            <label>Mijoz</label>
            {selectedCustomer ? (
              <div className="payment-summary">
                <span><strong>{selectedCustomer.name}</strong>{selectedCustomer.phone ? ` · ${selectedCustomer.phone}` : ''}{selectedCustomer.debt > 0 ? ` · qoldiq ${money(selectedCustomer.debt)} so‘m` : ''}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => setCustomerId('')}>Almashtirish</Button>
              </div>
            ) : creatingCustomer ? (
              <div className="form-grid">
                <label>Ism-familiya<input aria-label="Yangi mijoz ismi" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Masalan: Ali Valiyev" autoFocus /></label>
                <label>Telefon<input aria-label="Yangi mijoz telefoni" type="tel" value={newPhone} onChange={(event) => setNewPhone(event.target.value)} placeholder="+998" /></label>
                <div className="full">
                  <Button type="button" variant="link" size="sm" onClick={() => { setCreatingCustomer(false); setNewName(''); setNewPhone(''); }}>
                    <X />Mavjud mijozlardan tanlash
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="search-field">
                  <Search />
                  <input aria-label="Mijoz qidirish" placeholder="Mijoz ismi yoki telefoni…" value={customerQuery} onChange={(event) => setCustomerQuery(event.target.value)} />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {matches.map((customer) => (
                    <Button key={customer.id} type="button" variant="outline" size="sm" onClick={() => setCustomerId(customer.id)}>
                      <UserRound />{customer.name}{customer.phone ? ` · ${customer.phone}` : ''}
                    </Button>
                  ))}
                  {!matches.length && <span className="muted text-xs">Mijoz topilmadi — yangisini qo‘shing.</span>}
                </div>
                <Button type="button" variant="link" size="sm" onClick={() => setCreatingCustomer(true)}>
                  <Plus />Yangi mijoz
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="table-wrap mb-3">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mahsulot</th>
                <th className="numeric">Miqdor</th>
                <th className="numeric">Narx (so‘m)</th>
                <th className="numeric">Jami</th>
                <th aria-label="Amal" />
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const product = line.product_id ? productById.get(line.product_id) : undefined;
                return (
                  <tr key={line.id}>
                    <td>
                      <select aria-label="Mahsulot" value={line.product_id} onChange={(event) => pickProduct(line.id, event.target.value)}>
                        <option value="">Mahsulotni tanlang</option>
                        {available.map((item) => (
                          <option key={item.id} value={item.id}>{item.name} · {quantity(item.stock)} {item.unit.toLowerCase()}</option>
                        ))}
                      </select>
                    </td>
                    <td className="numeric">
                      <input aria-label="Miqdor" type="number" min="0.001" step="0.001" value={line.quantity} onChange={(event) => updateLine(line.id, { quantity: event.target.value })} />
                      <div className="muted text-xs">{product ? product.unit.toLowerCase() : '—'}</div>
                    </td>
                    <td className="numeric">
                      <input aria-label="Narx" type="number" min="0" step="0.01" value={line.price} onChange={(event) => updateLine(line.id, { price: event.target.value })} placeholder="0" />
                    </td>
                    <td className="numeric">{money((Number(line.quantity) || 0) * (Number(line.price) || 0))}</td>
                    <td>
                      <Button type="button" variant="ghost" size="icon" aria-label="Qatorni olib tashlash" title="Olib tashlash" disabled={lines.length === 1} onClick={() => setLines((old) => old.filter((item) => item.id !== line.id))}>
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={() => setLines((old) => [...old, emptyLine()])}>
          <Plus />Mahsulot qo‘shish
        </Button>

        <div className="form-grid mt-4">
          <label>To‘lov muddati (ixtiyoriy)<input aria-label="To‘lov muddati" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          <label>Izoh (ixtiyoriy)<textarea aria-label="Izoh" rows={2} maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Masalan: keyingi oy boshida to‘laydi" /></label>
        </div>

        </div>

        <div className="dialog-footer">
          <div className="payment-summary">
            <span>Jami qarz</span>
            <strong>{money(total)} so‘m</strong>
          </div>
          <p className="form-note mb-3">Mahsulotlar ombordan chiqim qilinadi va mijozga qarz sifatida yoziladi.</p>
          {error && <div className="error-text" role="alert">{error}</div>}
          <div className="form-actions">
            <Button type="button" variant="outline" onClick={onClose} disabled={entry.isPending}>Bekor qilish</Button>
            <SubmitButton pending={entry.isPending} label="Qarzni saqlash" />
          </div>
        </div>
      </form>
    </Modal>
  );
}

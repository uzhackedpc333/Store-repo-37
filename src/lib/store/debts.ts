import type { Debt } from './types';

export function debtBalance(debt: { amount: number; paid: number; written_off: number }) {
  return Math.max(0, Math.round((debt.amount - debt.paid - debt.written_off) * 100) / 100);
}

export type DebtEventKind = 'debt' | 'payment' | 'write_off';

export interface DebtEvent {
  id: string;
  kind: DebtEventKind;
  at: string;
  customer: string;
  receipt: string;
  amount: number;
  method: string;
  note: string;
  items: { name: string; unit: string; quantity: number; price: number }[];
}

/**
 * Qarz daftari tarixi: har bir yozuv, to‘lov va kechirish bitta xronologik
 * ro‘yxatga yig‘iladi (eng yangisi birinchi).
 */
export function debtEvents(debts: Debt[]): DebtEvent[] {
  const events: DebtEvent[] = [];
  for (const debt of debts) {
    events.push({
      id: `${debt.id}:debt`,
      kind: 'debt',
      at: debt.created_at,
      customer: debt.customer,
      receipt: debt.receipt,
      amount: debt.amount,
      method: '',
      note: debt.notes,
      items: debt.items.map((item) => ({ name: item.name, unit: item.unit, quantity: item.quantity, price: item.price })),
    });
    debt.payments.forEach((payment, index) => {
      events.push({
        id: `${debt.id}:pay:${index}`,
        kind: 'payment',
        at: payment.created_at,
        customer: debt.customer,
        receipt: debt.receipt,
        amount: payment.amount,
        method: payment.method,
        note: '',
        items: [],
      });
    });
    if (debt.written_off > 0 && debt.written_off_at) {
      events.push({
        id: `${debt.id}:write`,
        kind: 'write_off',
        at: debt.written_off_at,
        customer: debt.customer,
        receipt: debt.receipt,
        amount: debt.written_off,
        method: '',
        note: debt.write_off_reason,
        items: [],
      });
    }
  }
  return events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

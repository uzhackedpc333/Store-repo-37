import { describe, expect, it } from 'vitest';
import { debtBalance, debtEvents } from './debts';
import type { Debt } from './types';

describe('debt notebook balances', () => {
  it('subtracts actual payments from debt in so‘m', () => {
    expect(debtBalance({ amount: 100000, paid: 30000, written_off: 0 })).toBe(70000);
  });
  it('closes written-off debt without treating it as a payment', () => {
    const debt = { amount: 100000, paid: 30000, written_off: 70000 };
    expect(debtBalance(debt)).toBe(0);
    expect(debt.paid).toBe(30000);
  });
  it('never shows a negative balance after a sale refund', () => {
    expect(debtBalance({ amount: 30000, paid: 30000, written_off: 70000 })).toBe(0);
  });
});

const debt = (patch: Partial<Debt>): Debt => ({
  id: 'debt-1',
  customer: 'Ali Valiyev',
  phone: '',
  receipt: 'SC-1',
  amount: 100000,
  paid: 0,
  written_off: 0,
  written_off_at: null,
  write_off_reason: '',
  notes: '',
  sale_status: 'completed',
  items: [{ product_id: 'p1', name: 'Mix', unit: 'Kg', quantity: 2, price: 25000, cost: 0 }],
  due_date: null,
  created_at: '2026-12-01T09:00:00.000Z',
  payments: [],
  ...patch,
});

describe('debt notebook history', () => {
  it('lists the recorded debt with the taken items', () => {
    const event = debtEvents([debt({})])[0]!;
    expect(event.kind).toBe('debt');
    expect(event.amount).toBe(100000);
    expect(event.items).toEqual([{ name: 'Mix', unit: 'Kg', quantity: 2, price: 25000 }]);
  });

  it('keeps every payment as its own entry', () => {
    const events = debtEvents([
      debt({
        paid: 60000,
        payments: [
          { amount: 40000, method: 'cash', created_at: '2026-12-03T10:00:00.000Z' },
          { amount: 20000, method: 'card', created_at: '2026-12-05T10:00:00.000Z' },
        ],
      }),
    ]);
    expect(events.map((e) => e.kind)).toEqual(['payment', 'payment', 'debt']);
    expect(events[0]!.amount).toBe(20000);
    expect(events[0]!.method).toBe('card');
  });

  it('sorts newest first across debts', () => {
    const events = debtEvents([
      debt({ id: 'a', created_at: '2026-12-01T09:00:00.000Z' }),
      debt({ id: 'b', created_at: '2026-12-08T09:00:00.000Z' }),
    ]);
    expect(events.map((e) => e.at)).toEqual(['2026-12-08T09:00:00.000Z', '2026-12-01T09:00:00.000Z']);
  });

  it('adds a write-off entry with its reason and time', () => {
    const events = debtEvents([
      debt({ written_off: 100000, written_off_at: '2026-12-09T12:00:00.000Z', write_off_reason: 'Kelmadi' }),
    ]);
    const writeOff = events.find((e) => e.kind === 'write_off');
    expect(writeOff?.amount).toBe(100000);
    expect(writeOff?.note).toBe('Kelmadi');
    expect(events[0]!.kind).toBe('write_off');
  });

  it('skips write-off entries when nothing was forgiven', () => {
    const events = debtEvents([debt({ written_off: 0, written_off_at: null })]);
    expect(events.some((e) => e.kind === 'write_off')).toBe(false);
  });
});

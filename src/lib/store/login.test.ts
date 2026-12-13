import { describe, expect, it } from 'vitest';
import { resolveLogin, WORKER_EMAIL_DOMAIN } from './login';

describe('resolveLogin', () => {
  it("username ga worker domenini qo'shadi", () => {
    expect(resolveLogin(' ishchi1 ')).toBe(`ishchi1${WORKER_EMAIL_DOMAIN}`);
    expect(resolveLogin('temir.ali')).toBe(`temir.ali${WORKER_EMAIL_DOMAIN}`);
  });
  it("to'liq email ni o'zgartirmaydi (trim)", () => {
    expect(resolveLogin('U@Gmail.com ')).toBe('U@Gmail.com');
  });
  it("bo'sh yoki faqat @ bo'lsa xato beradi", () => {
    expect(() => resolveLogin('')).toThrow();
    expect(() => resolveLogin('   ')).toThrow();
    expect(() => resolveLogin('@gmail.com')).toThrow();
  });
});

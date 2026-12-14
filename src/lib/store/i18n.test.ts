import { describe, expect, it } from 'vitest';
import { localizeMonths, toCyrillic, translate } from './i18n';
import { clampFontScale } from './appearance';

describe('i18n', () => {
  it('keeps Uzbek Latin as default source', () => expect(translate('Sozlamalar', 'uz')).toBe('Sozlamalar'));
  it('transliterates to Uzbek Cyrillic', () => expect(toCyrillic('Qarz Daftari')).toBe('Қарз Дафтари'));
  it('handles o‘ and sh', () => expect(toCyrillic('Sho‘x')).toBe('Шўх'));
  it('translates to Russian and English', () => {
    expect(translate('Sozlamalar', 'ru')).toBe('Настройки');
    expect(translate('Sozlamalar', 'en')).toBe('Settings');
  });
  // Count labels keep the number in front, so only the trailing word changes — including Russian,
  // whose slot used to hold the English word instead of a Cyrillic one.
  it('translates finance count labels in both languages', () => {
    expect(translate('ta operatsiya', 'ru')).toBe('операций');
    expect(translate('ta operatsiya', 'en')).toBe('operations');
    expect(translate('ta yozuv', 'en')).toBe('records');
  });
  it('localizes Uzbek month abbreviations from Intl dates', () => {
    expect(localizeMonths('14-dek, 15:00', 'en')).toBe('14 Dec, 15:00');
    expect(localizeMonths('14-dek, 15:00', 'ru')).toBe('14 дек., 15:00');
    expect(localizeMonths('14-dek, 15:00', 'uz-cyrl')).toBe('14 дек, 15:00');
    expect(localizeMonths('14-dek, 15:00', 'uz')).toBe('14-dek, 15:00');
    expect(localizeMonths('14-dekabr', 'en')).toBe('14-dekabr');
  });
});

describe('font scale', () => {
  it('clamps between 50% and 200%', () => {
    expect(clampFontScale(0.3)).toBe(0.5);
    expect(clampFontScale(2.5)).toBe(2);
    expect(clampFontScale(0.51)).toBe(0.51);
  });
});

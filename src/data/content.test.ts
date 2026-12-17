import { describe, expect, it } from 'vitest';
import { PHASES } from '../components/GuidePictograms';
import { COMMUNE_LIST } from './communes';
import { TRANSLATIONS } from './i18n';

describe('HU-05 · Guía y preparación', () => {
  it('CA1: la guía tiene 4 fases (antes, durante, si el fuego te alcanza, después)', () => {
    expect(PHASES).toHaveLength(4);
  });

  it('CA1: cada fase tiene pictogramas y texto en español e inglés', () => {
    for (const phase of PHASES) {
      expect(phase.items.length, phase.id).toBeGreaterThan(0);
      for (const item of phase.items) {
        expect(item.es).toBeTruthy();
        expect(item.en).toBeTruthy();
        expect(item.icon).toBeTruthy();
      }
    }
  });
});

describe('HU-06 · Idioma, tema y zona', () => {
  it('CA1: todos los textos existen en español y en inglés', () => {
    const es = Object.keys(TRANSLATIONS.es).sort();
    const en = Object.keys(TRANSLATIONS.en).sort();
    expect(en).toEqual(es);
    for (const key of es) {
      expect(TRANSLATIONS.en[key], key).toBeTruthy();
    }
  });

  it('CA3: el selector de zona ofrece las 6 comunas con identificador único', () => {
    const keys = COMMUNE_LIST.map((c) => c.key);
    expect(new Set(keys).size).toBe(6);
  });
});

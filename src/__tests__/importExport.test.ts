import { describe, it, expect } from 'vitest';
import {
  exportScenarios,
  parseImportFile,
  mergeImport,
  ExportFileSchema,
} from '../utils/importExport';
import type { Scenario } from '../types';

// ── Fixtures ───────────────────────────────────────────────────────

const SCENARIO_1: Scenario = {
  id: 'test-abc',
  name: 'Cenário Teste',
  inputs: {
    patrimonio: 1_000_000,
    retornoAnual: 14,
    inflacao: 5,
    imposto: 15,
    gastoMensalManual: 10_000,
    useCategories: false,
    categories: [{ id: 'c1', name: 'Moradia', monthlyValue: 4_000 }],
  },
  createdAt: '2024-01-01T00:00:00.000Z',
};

const SCENARIO_2: Scenario = {
  id: 'test-xyz',
  name: 'Cenário 2',
  inputs: {
    patrimonio: 500_000,
    retornoAnual: 10,
    inflacao: 4,
    imposto: 15,
    gastoMensalManual: 5_000,
    useCategories: false,
    categories: [],
  },
};

// ── Export/Import Roundtrip ────────────────────────────────────────

describe('exportScenarios', () => {
  it('should produce a valid ExportFile', () => {
    const data = exportScenarios([SCENARIO_1]);
    expect(data.schemaVersion).toBe(1);
    expect(data.scenarios).toHaveLength(1);
    expect(data.scenarios[0].id).toBe('test-abc');
    expect(typeof data.exportedAt).toBe('string');
  });

  it('should validate with Zod ExportFileSchema', () => {
    const data = exportScenarios([SCENARIO_1, SCENARIO_2]);
    const result = ExportFileSchema.safeParse(data);
    expect(result.success).toBe(true);
  });
});

describe('parseImportFile', () => {
  it('roundtrip: export → JSON string → import returns same data (tolerância float)', () => {
    const exported = exportScenarios([SCENARIO_1]);
    const json = JSON.stringify(exported);
    const result = parseImportFile(json);

    expect(result.ok).toBe(true);
    expect(result.scenarios).toHaveLength(1);

    const s = result.scenarios![0];
    expect(s.id).toBe(SCENARIO_1.id);
    expect(s.name).toBe(SCENARIO_1.name);
    // Tolerância float nos valores numéricos
    expect(Math.abs(s.inputs.patrimonio - SCENARIO_1.inputs.patrimonio)).toBeLessThan(0.01);
    expect(Math.abs(s.inputs.retornoAnual - SCENARIO_1.inputs.retornoAnual)).toBeLessThan(0.001);
  });

  it('roundtrip com múltiplos cenários', () => {
    const exported = exportScenarios([SCENARIO_1, SCENARIO_2]);
    const json = JSON.stringify(exported);
    const result = parseImportFile(json);

    expect(result.ok).toBe(true);
    expect(result.scenarios).toHaveLength(2);
    expect(result.scenarios!.map((s) => s.id)).toEqual(['test-abc', 'test-xyz']);
  });

  it('should fail on invalid JSON', () => {
    const result = parseImportFile('not valid json {{{');
    expect(result.ok).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors![0]).toMatch(/JSON inválido/i);
  });

  it('should fail on wrong schemaVersion', () => {
    const bad = JSON.stringify({ schemaVersion: 99, exportedAt: new Date().toISOString(), scenarios: [] });
    const result = parseImportFile(bad);
    expect(result.ok).toBe(false);
  });

  it('should fail on missing required fields', () => {
    const bad = JSON.stringify({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      scenarios: [{ id: 'x', name: 'y', inputs: { patrimonio: -1 } }],
    });
    const result = parseImportFile(bad);
    expect(result.ok).toBe(false);
    expect(result.errors?.length).toBeGreaterThan(0);
  });
});

// ── Migration v0 → v1 ─────────────────────────────────────────────

describe('v0 migration', () => {
  it('should migrate raw array (v0) to v1', () => {
    const v0Array = [
      {
        id: 'v0-id',
        name: 'Cenário Antigo',
        inputs: {
          patrimonio: 800_000,
          retornoAnual: 12,
          inflacao: 5,
          imposto: 15,
          gastoMensalManual: 8_000,
          useCategories: false,
          categories: [],
        },
      },
    ];

    const json = JSON.stringify(v0Array);
    const result = parseImportFile(json);

    expect(result.ok).toBe(true);
    expect(result.scenarios).toHaveLength(1);
    expect(result.scenarios![0].id).toBe('v0-id');
    expect(result.scenarios![0].inputs.patrimonio).toBe(800_000);
  });
});

// ── mergeImport ────────────────────────────────────────────────────

describe('mergeImport', () => {
  it('mode=merge: creates new ID for conflicting scenarios', () => {
    const existing = [SCENARIO_1];
    const incoming = [{ ...SCENARIO_1, name: 'Conflito' }]; // same ID
    const merged = mergeImport(existing, incoming, 'merge');

    expect(merged).toHaveLength(2);
    // O importado recebe um novo ID
    const imported = merged.find((s) => s.name === 'Conflito (importado)');
    expect(imported).toBeDefined();
    expect(imported!.id).not.toBe(SCENARIO_1.id);
  });

  it('mode=merge: keeps new IDs intact', () => {
    const existing = [SCENARIO_1];
    const incoming = [SCENARIO_2]; // different ID
    const merged = mergeImport(existing, incoming, 'merge');

    expect(merged).toHaveLength(2);
    expect(merged.map((s) => s.id)).toContain('test-xyz');
  });

  it('mode=replace: overwrites scenarios with same ID', () => {
    const existing = [SCENARIO_1];
    const updated: Scenario = { ...SCENARIO_1, name: 'Atualizado' };
    const merged = mergeImport(existing, [updated], 'replace');

    expect(merged).toHaveLength(1);
    expect(merged[0].name).toBe('Atualizado');
  });

  it('mode=replace: adds new scenarios', () => {
    const existing = [SCENARIO_1];
    const merged = mergeImport(existing, [SCENARIO_2], 'replace');
    expect(merged).toHaveLength(2);
  });
});

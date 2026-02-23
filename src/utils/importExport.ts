/**
 * Import/Export de cenários — schema versionado com Zod.
 *
 * schemaVersion 1: estrutura atual
 * Migrators: v0 (array puro) → v1 (ExportFile)
 */
import { z } from 'zod';
import type { ExportFile, Scenario } from '../types';

export const APP_VERSION = '1.0.0';

// ── Zod Schemas ───────────────────────────────────────────────────

const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  monthlyValue: z.number(),
});

const TaxConfigSchema = z.object({
  rendimento: z.number(),
  ganhoCapital: z.number(),
  feeAnual: z.number(),
  spreadCambio: z.number(),
}).optional();

const CurrencySchema = z.enum(['BRL', 'USD', 'EUR', 'GBP', 'CAD']);

const FXConfigSchema = z.object({
  baseCurrency: CurrencySchema,
  rates: z.record(z.string(), z.number()).optional(),
  ratesDate: z.string().optional(),
}).optional();

const AssetTypeSchema = z.enum(['imovel', 'carro', 'barco', 'aviao', 'outros']);

const AssetItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: AssetTypeSchema,
  capex: z.number(),
  capexDate: z.string().optional(),
  opexAnual: z.number(),
  opexVariavel: z.number().optional(),
  depreciacao: z.number().optional(),
  moeda: CurrencySchema.optional(),
});

const EventTypeSchema = z.enum([
  'aporte', 'retirada', 'compra_ativo', 'venda_ativo',
  'choque_retorno', 'mudanca_gasto', 'mudanca_pais', 'fee_extra',
]);

const TimelineEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  type: EventTypeSchema,
  description: z.string(),
  value: z.number().optional(),
  assetId: z.string().optional(),
  currency: CurrencySchema.optional(),
});

const PortfolioAllocationSchema = z.object({
  rendaFixa: z.number(),
  acoes: z.number(),
  caixa: z.number(),
  exterior: z.number(),
  returnRendaFixa: z.number(),
  returnAcoes: z.number(),
  returnCaixa: z.number(),
  returnExterior: z.number(),
  volRendaFixa: z.number(),
  volAcoes: z.number(),
  volCaixa: z.number(),
  volExterior: z.number(),
  // IR por classe (opcional — default 15%)
  taxRendaFixa: z.number().optional(),
  taxAcoes: z.number().optional(),
  taxCaixa: z.number().optional(),
  taxExterior: z.number().optional(),
  // Fee por classe (opcional — default: fee global)
  feeRendaFixa: z.number().optional(),
  feeAcoes: z.number().optional(),
  feeCaixa: z.number().optional(),
  feeExterior: z.number().optional(),
}).optional();

const SafeWithdrawalConfigSchema = z.object({
  mode: z.enum(['percentual_fixo', 'guardrails']),
  percentualAnual: z.number(),
  guardrailsEnabled: z.boolean(),
  guardrailMin: z.number().optional(),
  guardrailMax: z.number().optional(),
}).optional();

const MonteCarloConfigSchema = z.object({
  enabled: z.boolean(),
  simulacoes: z.number().int().min(10).max(1000),
  horizonte: z.number().int().min(1).max(50),
  volatilidade: z.number(),
}).optional();

const PreservationConfigSchema = z.object({
  rule: z.enum(['end', 'path']),
  horizonYears: z.number().int().min(1).max(100),
  minRealFloor: z.number().min(0).max(2).optional(),
}).optional();

export const ScenarioInputsSchema = z.object({
  // v0 fields
  patrimonio: z.number().nonnegative(),
  retornoAnual: z.number().nonnegative(),
  inflacao: z.number().nonnegative(),
  imposto: z.number().min(0).max(100),
  gastoMensalManual: z.number().nonnegative(),
  useCategories: z.boolean(),
  categories: z.array(CategorySchema),
  // v1 fields (opcionais)
  taxConfig: TaxConfigSchema,
  fxConfig: FXConfigSchema,
  assets: z.array(AssetItemSchema).optional(),
  events: z.array(TimelineEventSchema).optional(),
  portfolio: PortfolioAllocationSchema,
  safeWithdrawal: SafeWithdrawalConfigSchema,
  monteCarlo: MonteCarloConfigSchema,
  horizonte: z.number().int().min(1).max(100).optional(),
  preservationConfig: PreservationConfigSchema,
});

export const ScenarioSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  inputs: ScenarioInputsSchema,
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const ExportFileSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  appVersion: z.string().optional(),
  scenarios: z.array(ScenarioSchema),
});

// ── Migrators ────────────────────────────────────────────────────

/** Detecta se o JSON é um array puro (v0: apenas Scenario[]) */
function isV0Array(data: unknown): data is unknown[] {
  return Array.isArray(data);
}

/** Migra v0 (array puro de cenários) para v1 ExportFile */
function migrateV0ToV1(rawScenarios: unknown[]): unknown {
  // Normaliza cada cenário para o formato esperado
  const scenarios = rawScenarios.map((s: unknown) => {
    const raw = s as Record<string, unknown>;
    const rawInputs = typeof raw.inputs === 'object' && raw.inputs !== null
      ? (raw.inputs as Record<string, unknown>)
      : {};
    return {
      id: String(raw.id ?? Date.now().toString(36)),
      name: String(raw.name ?? 'Cenário importado'),
      inputs: {
        patrimonio: 0,
        retornoAnual: 10,
        inflacao: 5,
        imposto: 15,
        gastoMensalManual: 0,
        useCategories: false,
        categories: [],
        ...rawInputs,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    scenarios,
  };
}

// ── Export ────────────────────────────────────────────────────────

export function exportScenarios(scenarios: Scenario[]): ExportFile {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    scenarios: scenarios.map((s) => ({
      ...s,
      updatedAt: new Date().toISOString(),
    })),
  };
}

export function downloadExport(data: ExportFile, filename?: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename ?? `cenarios-patrimonial-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Import ────────────────────────────────────────────────────────

export type ImportMode = 'merge' | 'replace';

export interface ImportResult {
  ok: boolean;
  scenarios?: Scenario[];
  errors?: string[];
  warnings?: string[];
}

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function parseImportFile(raw: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ['JSON inválido — verifique o arquivo.'] };
  }

  // Migração automática de v0
  let normalized: unknown = parsed;
  if (isV0Array(parsed)) {
    try {
      normalized = migrateV0ToV1(parsed);
    } catch (e) {
      return { ok: false, errors: [`Falha na migração v0→v1: ${String(e)}`] };
    }
  }

  // Validação com Zod
  const result = ExportFileSchema.safeParse(normalized);
  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => `${issue.path.join('.')}: ${issue.message}`
    );
    return { ok: false, errors };
  }

  return { ok: true, scenarios: result.data.scenarios as Scenario[] };
}

export function mergeImport(
  existing: Scenario[],
  incoming: Scenario[],
  mode: ImportMode,
): Scenario[] {
  if (mode === 'replace') {
    // Substitui cenários com mesmo ID; adiciona novos
    const map = new Map(existing.map((s) => [s.id, s]));
    for (const s of incoming) map.set(s.id, s);
    return Array.from(map.values());
  }

  // Merge: novos IDs para conflitos
  const existingIds = new Set(existing.map((s) => s.id));
  const toAdd = incoming.map((s) => {
    if (existingIds.has(s.id)) {
      return {
        ...s,
        id: genId(),
        name: `${s.name} (importado)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
    return s;
  });
  return [...existing, ...toAdd];
}

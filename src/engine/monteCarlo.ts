/**
 * Monte Carlo Engine — módulo puro.
 *
 * MVP: simulações síncronas com limite de 1000.
 * Para N grande, recomenda-se mover para Web Worker (ver README).
 *
 * Correlação entre classes: assumida 0 no MVP (documentado).
 * Distribuição de retornos: normal (Box-Muller).
 */
import type { MonteCarloResult } from '../types';

// ── Box-Muller transform (normal padrão) ─────────────────────────

function randNormal(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ── Interface ─────────────────────────────────────────────────────

export interface MonteCarloParams {
  P0: number;
  r: number;          // retorno médio anual decimal
  vol: number;        // volatilidade anual decimal (desvio padrão)
  _i?: number;        // inflação anual decimal (reservado para uso futuro)
  t: number;          // alíquota imposto decimal
  feeAnual: number;   // taxa adm decimal
  monthlySpend: number;
  years: number;
  simulacoes: number; // cap em 1000 para não travar UI
}

export function runMonteCarlo(params: MonteCarloParams): MonteCarloResult {
  const { P0, r, vol, t, feeAnual, monthlySpend, years } = params;
  const N = Math.min(params.simulacoes, 1000);
  const G = monthlySpend * 12;

  // Armazena séries temporais de todos os caminhos
  const allPaths: number[][] = Array.from({ length: N }, () => new Array(years).fill(0));
  const finalValues: number[] = [];
  let survivedCount = 0;
  let drawdownCount = 0;

  for (let sim = 0; sim < N; sim++) {
    let p = P0;
    let peak = P0;
    let broke = false;
    let maxDrawdown = 0;

    for (let k = 0; k < years; k++) {
      // Retorno estocástico (log-normal via normal)
      const drift = r - vol * vol * 0.5; // correção de Itô
      const shock = randNormal() * vol;
      const rAnnual = Math.exp(drift + shock) - 1;

      const rBruto = p * rAnnual;
      const ir = Math.max(rBruto, 0) * t; // IR apenas em ganhos positivos
      const fee = p * feeAnual;
      const rLiq = rBruto - ir - fee;
      p = p + rLiq - G;

      if (p <= 0) {
        p = 0;
        broke = true;
      }

      allPaths[sim][k] = p;

      if (p > peak) peak = p;
      if (peak > 0) {
        const dd = (peak - p) / peak;
        if (dd > maxDrawdown) maxDrawdown = dd;
      }
    }

    finalValues.push(p);
    if (!broke) survivedCount++;
    if (maxDrawdown > 0.3) drawdownCount++;
  }

  // Percentis por ano
  const p5: number[] = new Array(years).fill(0);
  const p50: number[] = new Array(years).fill(0);
  const p95: number[] = new Array(years).fill(0);

  for (let k = 0; k < years; k++) {
    const vals = allPaths.map((path) => path[k]).sort((a, b) => a - b);
    p5[k] = vals[Math.floor(N * 0.05)] ?? 0;
    p50[k] = vals[Math.floor(N * 0.50)] ?? 0;
    p95[k] = vals[Math.floor(N * 0.95)] ?? 0;
  }

  return {
    p5,
    p50,
    p95,
    probManteve: (survivedCount / N) * 100,
    probDrawdown: (drawdownCount / N) * 100,
    finalValues,
  };
}

/** Calcula percentis de um array ordenado */
export function percentile(sortedArr: number[], p: number): number {
  const idx = Math.floor(sortedArr.length * p);
  return sortedArr[Math.min(idx, sortedArr.length - 1)] ?? 0;
}

import type { ProjectionResult, YearRow } from '../types';

export function computeProjection(params: {
  P0: number;
  r: number;
  i: number;
  t: number;
  monthlySpend: number;
  years: number;
}): ProjectionResult {
  const { P0, r, i, t, monthlySpend, years } = params;
  const G = monthlySpend * 12;
  const rows: YearRow[] = [];
  let pPrev = P0;
  let brokeYear: number | null = null;

  for (let k = 1; k <= years; k++) {
    const pIn = pPrev;
    const rBruto = pIn * r;
    const ir = rBruto * t;
    const rLiq = rBruto - ir;
    const pOut = pIn + rLiq - G;
    const pReal = pOut / Math.pow(1 + i, k);

    rows.push({ year: k, pIn, rBruto, ir, rLiq, gasto: G, pOut, pReal });

    if (pOut <= 0) {
      brokeYear = k;
      break;
    }

    pPrev = pOut;
  }

  return { rows, brokeYear };
}

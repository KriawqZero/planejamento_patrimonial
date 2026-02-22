export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatBRLCompact(value: number): string {
  if (Math.abs(value) >= 1e9) return `R$ ${(value / 1e9).toFixed(1).replace('.', ',')}B`;
  if (Math.abs(value) >= 1e6) return `R$ ${(value / 1e6).toFixed(1).replace('.', ',')}M`;
  if (Math.abs(value) >= 1e3) return `R$ ${(value / 1e3).toFixed(0)}K`;
  return formatBRL(value);
}

export function formatPct(value: number, decimals = 2): string {
  return `${value.toFixed(decimals).replace('.', ',')}%`;
}

export function formatYAxis(value: number): string {
  if (Math.abs(value) >= 1e9) return `R$${(value / 1e9).toFixed(0)}B`;
  if (Math.abs(value) >= 1e6) return `R$${(value / 1e6).toFixed(0)}M`;
  if (Math.abs(value) >= 1e3) return `R$${(value / 1e3).toFixed(0)}K`;
  return `R$${value.toFixed(0)}`;
}

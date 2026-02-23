import type { ScenarioInputs, PortfolioComputedResult } from '../../types';
import { formatBRL, formatPct } from '../../utils/format';
import Panel from '../layout/Panel';
import FxSafeWithdrawalPanel from '../../components/FxSafeWithdrawalPanel';

interface Props {
  inputs: ScenarioInputs;
  onInputsChange: (inputs: ScenarioInputs) => void;
  portfolioResult?: PortfolioComputedResult;
}

export default function TaxSection({ inputs, onInputsChange, portfolioResult }: Props) {
  const portfolioActive = Boolean(inputs.portfolio && portfolioResult);

  const irAnual = portfolioActive
    ? portfolioResult!.totalTaxPaid
    : inputs.patrimonio * (inputs.retornoAnual / 100) * (inputs.imposto / 100);
  const effectiveTaxRate = portfolioActive
    ? portfolioResult!.effectiveTaxRate * 100
    : inputs.imposto;
  const feeAnual = inputs.taxConfig?.feeAnual ?? 0;
  const feeAbs = inputs.patrimonio * feeAnual / 100;

  return (
    <div className="flex gap-3 h-full p-3 overflow-hidden">
      {/* Config */}
      <div className="w-96 shrink-0 overflow-y-auto">
        <Panel
          title="Impostos & Câmbio"
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21l-7-7-7 7V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
            </svg>
          }
          info="Configuração de câmbio, saque seguro e alíquotas de impostos. Quando alocação está ativa, o IR é calculado por classe."
          noPad
        >
          <div className="p-2">
            <FxSafeWithdrawalPanel inputs={inputs} onChange={onInputsChange} />
          </div>
        </Panel>
      </div>

      {/* Resumo de impostos */}
      <div className="flex-1 min-w-0 flex flex-col gap-3 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          <Panel
            title="IR Anual (Ano 1)"
            info="Imposto de renda pago no primeiro ano da projeção. Quando alocação ativa, calculado por classe."
          >
            <p className="text-2xl font-bold tabular-nums text-red-600 dark:text-ctp-red">{formatBRL(irAnual)}</p>
            <p className="text-xs text-muted mt-1">{formatBRL(irAnual / 12)}/mês</p>
            {portfolioActive && (
              <p className="text-xs text-subtle mt-2">IR efetivo: {formatPct(effectiveTaxRate, 1)}</p>
            )}
          </Panel>

          <Panel
            title="Fee Anual"
            info="Taxa de administração/custódia anual (feeAnual global)."
          >
            <p className="text-2xl font-bold tabular-nums text-amber-600 dark:text-ctp-yellow">{formatBRL(feeAbs)}</p>
            <p className="text-xs text-muted mt-1">{formatPct(feeAnual)} a.a.</p>
          </Panel>
        </div>

        {/* IR por classe quando portfolio ativo */}
        {portfolioActive && portfolioResult && (
          <Panel
            title="IR por Classe de Ativo"
            info="Alíquota e valor do IR por classe de ativo na alocação configurada."
            noPad
          >
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-card-alt">
                  <th className="text-left px-3 py-2 text-subtle font-semibold">Classe</th>
                  <th className="text-right px-3 py-2 text-subtle font-semibold">Peso</th>
                  <th className="text-right px-3 py-2 text-subtle font-semibold">Renda bruta/ano</th>
                  <th className="text-right px-3 py-2 text-subtle font-semibold">Alíquota</th>
                  <th className="text-right px-3 py-2 text-subtle font-semibold">IR/ano</th>
                  <th className="text-right px-3 py-2 text-subtle font-semibold">IR/mês</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-faint">
                {portfolioResult.perClass.map((cls) => (
                  <tr key={cls.assetClassId} className="hover:bg-card-alt/50">
                    <td className="px-3 py-2 font-medium text-body">{cls.label}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-subtle">{formatPct(cls.weight * 100, 0)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-body">{formatBRL(cls.incomeGrossAnnual)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">{formatPct(cls.incomeTaxRate * 100, 0)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-red-500 dark:text-ctp-red font-semibold">
                      {formatBRL(cls.taxPaidAnnual)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">
                      {formatBRL(cls.taxPaidAnnual / 12)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-outline bg-card-alt font-bold">
                  <td className="px-3 py-2 text-heading">Total</td>
                  <td className="px-3 py-2 text-right">—</td>
                  <td className="px-3 py-2 text-right tabular-nums text-heading">{formatBRL(portfolioResult.totalIncomeGross)}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted">{formatPct(effectiveTaxRate, 1)} ef.</td>
                  <td className="px-3 py-2 text-right tabular-nums text-red-500 dark:text-ctp-red">{formatBRL(portfolioResult.totalTaxPaid)}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted">{formatBRL(portfolioResult.totalTaxPaid / 12)}</td>
                </tr>
              </tfoot>
            </table>
          </Panel>
        )}

        {/* Info quando não tem portfolio */}
        {!portfolioActive && (
          <Panel
            title="Como configurar IR por classe"
            info="Ative a alocação na seção Carteira para definir alíquotas de IR individualizadas."
          >
            <p className="text-xs text-muted">
              Quando a alocação está desativada, o IR global de{' '}
              <strong className="text-heading">{formatPct(inputs.imposto)}</strong> é aplicado
              sobre todo o rendimento bruto.
            </p>
            <p className="text-xs text-muted mt-2">
              Acesse <strong className="text-heading">Carteira → Alocação</strong> para configurar
              alíquotas individuais por Renda Fixa, Ações, Caixa e Exterior.
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}

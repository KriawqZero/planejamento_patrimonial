# Simulador Patrimonial

Aplicação React de planejamento financeiro de longo prazo. Projeta evolução patrimonial considerando retorno, inflação, impostos, gastos e ativos.

## Stack

- **Framework**: React 19 + Vite 7 + TypeScript 5.9
- **Estilo**: Tailwind CSS v4 + Catppuccin Macchiato (dark mode)
- **Estado**: Zustand
- **Validação**: Zod
- **Gráficos**: Recharts
- **Testes**: Vitest

## Como rodar

```bash
# Requer Node 24+
nvm use 24
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # Build de produção
pnpm test      # Testes unitários (51 testes)
```

---

## Funcionalidades

### Tema (Light / Dark / Sistema)

O tema é controlado pelo botão **☀️/🌙** no header.

- **Light**: paleta slate original  
- **Dark**: [Catppuccin Macchiato](https://catppuccin.com)  
- **Sistema**: segue `prefers-color-scheme` do OS  
- Persiste em `localStorage` (`patrimonial_theme`)

Para adicionar novos tokens de cor, edite `:root` e `.dark` em `src/index.css` e mapeie via `@theme inline`.

---

### Export / Import de Cenários

**Exportar**: menu do seletor de cenários → "Exportar cenário atual" ou "Exportar todos" — baixa um `.json`.

**Importar**: menu → "Importar cenários" → arraste um `.json` ou clique para selecionar.

Dois modos de importação:
- **Mesclar**: cria novos IDs para cenários em conflito (sem sobrescrever)
- **Substituir**: sobrescreve cenários com o mesmo ID

**Schema versionado** (`schemaVersion: 1`):
```json
{
  "schemaVersion": 1,
  "exportedAt": "2024-01-01T00:00:00.000Z",
  "appVersion": "1.0.0",
  "scenarios": [...]
}
```

Arquivos do formato antigo (v0, array puro `Scenario[]`) são migrados automaticamente para v1 na importação.

Para adicionar `schemaVersion: 2` no futuro, crie um novo migrator em `src/utils/importExport.ts` seguindo o padrão de `migrateV0ToV1`.

---

### País / Moeda / Câmbio

No painel lateral **"Moeda e Saque Seguro"**:

1. Selecione a **moeda base** do cenário (BRL, USD, EUR, GBP, CAD)
2. Ajuste as **taxas de câmbio** (R$ por 1 unidade da moeda estrangeira)

Os cards mostram valores na moeda local. Tooltips no hover exibem conversões secundárias.

As taxas são configuradas manualmente (câmbio fixo — MVP). Para câmbio dinâmico com API externa, implemente em `src/engine/fx.ts`.

---

### Saque Seguro

No painel **"Moeda e Saque Seguro"**:

- **% Fixo**: retira `X%` do patrimônio por ano (ex: 4% = regra dos 4%)
- **Guardrails**: reduz o saque em drawdown; limita aumento em anos bons

O saque seguro aparece nos cards KPI (renda mensal) e no drill-down de cada ano.

---

### Cards com Drill-down

Clique em qualquer card de KPI para abrir um **drawer lateral** com 3 abas:

- **Resumo**: patrimônio inicial/final, reinvestimento, premissas
- **Detalhado**: breakdown linha a linha (rendimento bruto → IR → fee → gasto → reinvestimento)
- **Auditoria**: log de cálculo com inputs e outputs explícitos para rastreabilidade

---

### Saque Seguro vs. Saque Máx. Preservando Poder de Compra

O sistema oferece **dois conceitos distintos** de retirada mensal:

#### 1. Saque seguro (regra dos 4%)
- Fórmula simples: `patrimônio × 4% ÷ 12`
- Percentual configurável (1–10%).
- Amplamente estudado (Bengen/Trinity Study) para horizontes de 30 anos.
- **Limitação**: não garante que o patrimônio *real* (ajustado pela inflação) seja preservado. Em cenários com retorno baixo ou inflação alta, o poder de compra do patrimônio pode cair mesmo retirando apenas 4%.

#### 2. Saque máx. preservando poder de compra 🛡
- Encontra o maior saque mensal em **R$ de hoje** (poder de compra constante) tal que o patrimônio real não caia abaixo de um piso configurável.
- Em meses futuros, o valor nominal cresce com a inflação — mas o poder de compra permanece fixo.
- Usa **busca binária** sobre a simulação determinística completa (com impostos, fees, eventos, OPEX e alocação por classes).

**Dois critérios disponíveis:**

| Critério | Regra | Quando usar |
|----------|-------|-------------|
| **Fim** | patrimônio real no ano T ≥ P₀ | Aceita variação no meio, exige integridade no fim |
| **Caminho** | patrimônio real em *todos* os anos ≥ P₀ | Mais rígido; ideal se não quer ver o real cair em nenhum momento |

**Quando usar qual:**
- Se você quer uma regra simples e histórica → **saque seguro 4%**
- Se você quer garantir explicitamente que o patrimônio real não diminua → **saque máx. preservando poder de compra**
- Os dois valores são exibidos lado a lado no card para comparação direta.

> **Método numérico:** bisseção com tolerância de R$1 ou 0,01% do patrimônio, máx. 80 iterações × horizonte em anos. Performance tipicamente < 1ms.

---

### Monte Carlo

Seção expansível na área de resultados. Configure:
- **Volatilidade** (% ao ano)
- **Número de simulações** (máx. 1000 para não travar a UI)
- **Horizonte** (anos)

Exibe P5/P50/P95 ao longo do tempo e probabilidade de sobrevivência do patrimônio.

> **Correlação entre classes assumida = 0 (MVP)**. A volatilidade ponderada da carteira usa essa simplificação. Documente isso ao apresentar resultados.

---

### Ativos (CAPEX/OPEX)

Painel **"Ativos"** no sidebar. Cadastre imóveis, carros, barcos, etc. com:
- Custo de aquisição (CAPEX) e data
- Custo operacional anual (OPEX)
- Depreciação (opcional)

O OPEX é descontado do rendimento anualmente na projeção a partir da data de aquisição.

---

### Eventos (Timeline)

Painel **"Eventos"** no sidebar. Adicione eventos na linha do tempo:
- Aportes e retiradas pontuais
- Choques de retorno (ex: -20pp em uma crise)
- Mudança de gasto mensal
- Taxas extras

Os eventos são ordenados cronologicamente e aplicados na projeção.

---

### Alocação de Carteira + Retorno Calculado

Painel **"Alocação"** no sidebar. Quando ativado:

- % em Renda Fixa, Ações, Caixa, Exterior
- Retorno bruto esperado por classe
- **Alíquota de IR por classe** (padrão 15% — configure individualmente por tipo de ativo)
- Fee anual por classe (opcional; herda o fee global se não configurado)
- Volatilidade por classe (usada no Monte Carlo)

**Como funciona o retorno calculado:**

Quando a alocação está ativa, o sistema usa `computePortfolioFromAllocation()` para calcular:
1. Retorno bruto ponderado = `Σ(peso_i × retorno_i)`
2. IR por classe = `incomeGross_i × taxRate_i` (cada classe tem sua alíquota)
3. IR efetivo agregado = `totalIRPago / totalRendaBruta`
4. Retorno líquido efetivo = `(rendaBruta - IRtotal - feeTotal) / patrimônio`

O retorno calculado **substitui** o retorno manual e o IR global. O imposto manual vira fallback apenas se a alocação for desativada.

**Dashboard — "Detalhamento da Carteira"**: bloco exibido automaticamente quando a alocação está ativa, com cards por classe (renda bruta, IR pago, fee, renda líquida/mês) e tabela totalizadora.

---

### Governança

Seção **"Governança"** na área de resultados. Checklist de boas práticas:
- Organização de contas
- Documentação patrimonial
- Segurança e acesso
- Revisões periódicas

> ⚠️ Não constitui assessoria jurídica, fiscal ou financeira.

---

## Arquitetura

```
src/
├── engine/           # Cálculos puros (sem React)
│   ├── compute.ts    # Projeção patrimonial
│   ├── fx.ts         # Conversão de moedas
│   └── monteCarlo.ts # Simulações MC
├── store/
│   └── useAppStore.ts # Zustand (cenários, estado global)
├── context/
│   └── ThemeContext.tsx # Tema light/dark/system
├── utils/
│   ├── importExport.ts  # Zod schemas + export/import
│   ├── storage.ts       # localStorage
│   └── format.ts        # Formatação BRL, %
├── components/       # Componentes React
│   ├── AllocationBreakdown.tsx  # Detalhamento por classe na dashboard
│   ├── CardDrawer.tsx
│   ├── ImportExportPanel.tsx
│   ├── AssetsPanel.tsx
│   ├── EventsPanel.tsx
│   ├── MonteCarloPanel.tsx
│   ├── PortfolioPanel.tsx
│   ├── GovernancePanel.tsx
│   ├── FxSafeWithdrawalPanel.tsx
│   └── ... (existentes)
├── types.ts          # Todos os tipos TypeScript
└── App.tsx           # Componente principal
```

### Princípios

- **Engine puro**: `src/engine/` não depende de React — funções determinísticas, testáveis
- **Backward compat**: novos campos em `ScenarioInputs` são todos opcionais
- **Persistência**: localStorage com migração automática de schema
- **Sem backend**: dados no browser; troque `storage.ts` por API REST se necessário

---

## O que é MVP vs. Futuro

| Feature | Status |
|---|---|
| Tema Light/Dark/Sistema | ✅ Completo |
| Export/Import JSON versionado | ✅ Completo |
| Migração v0 → v1 | ✅ Completo |
| Cards com drill-down (3 níveis) | ✅ Completo |
| Renda mensal bruta/líquida/real | ✅ Completo |
| Saque seguro (% fixo + guardrails) | ✅ Completo |
| Ativos CAPEX/OPEX | ✅ Completo |
| Eventos timeline | ✅ Completo |
| Monte Carlo (síncrono, 1000 sim.) | ✅ MVP |
| Alocação por classes + IR por classe | ✅ Completo |
| Retorno calculado via alocação (fonte única) | ✅ Completo |
| Dashboard detalhamento por classe | ✅ Completo |
| Saque máx. preservando poder de compra | ✅ Completo |
| FX fixo por par | ✅ MVP |
| Impostos/fees simplificados (+ por classe) | ✅ Completo |
| Governança/checklist | ✅ MVP |
| Monte Carlo (Web Worker) | 🔜 Futuro |
| MC para saque máx. preservação | ✅ MVP (síncrono) |
| FX com drift + volatilidade | 🔜 Futuro |
| Correlação entre classes ≠ 0 | 🔜 Futuro |
| PDF export | 🔜 Futuro |
| Backend/sincronização em nuvem | 🔜 Futuro |
| Tooltip de conversão de moeda no hover | 🔜 Futuro |

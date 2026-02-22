export interface Category {
  id: string;
  name: string;
  monthlyValue: number;
}

export interface ScenarioInputs {
  patrimonio: number;
  retornoAnual: number;   // % e.g. 14 = 14% a.a.
  inflacao: number;       // % e.g. 5 = 5% a.a.
  imposto: number;        // % e.g. 15 = 15%
  gastoMensalManual: number;
  useCategories: boolean;
  categories: Category[];
}

export interface Scenario {
  id: string;
  name: string;
  inputs: ScenarioInputs;
}

export interface YearRow {
  year: number;
  pIn: number;
  rBruto: number;
  ir: number;
  rLiq: number;
  gasto: number;
  pOut: number;
  pReal: number;
}

export interface ProjectionResult {
  rows: YearRow[];
  brokeYear: number | null;
}

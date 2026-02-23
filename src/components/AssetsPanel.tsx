import { useState } from 'react';
import type { AssetItem, AssetType, ScenarioInputs } from '../types';
import { formatBRL } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const ASSET_ICONS: Record<AssetType, string> = {
  imovel: '🏠', carro: '🚗', barco: '⛵', aviao: '✈️', outros: '💼',
};

const ASSET_LABELS: Record<AssetType, string> = {
  imovel: 'Imóvel', carro: 'Carro', barco: 'Barco', aviao: 'Avião', outros: 'Outros',
};

const ASSET_TYPES: AssetType[] = ['imovel', 'carro', 'barco', 'aviao', 'outros'];

function AssetCard({
  asset,
  onUpdate,
  onDelete,
}: {
  asset: AssetItem;
  onUpdate: (a: AssetItem) => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const set = <K extends keyof AssetItem>(key: K, value: AssetItem[K]) =>
    onUpdate({ ...asset, [key]: value });

  return (
    <div className="rounded-xl border border-outline bg-card overflow-hidden">
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-xl">{ASSET_ICONS[asset.type]}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-heading truncate">{asset.name || 'Ativo sem nome'}</p>
          <p className="text-xs text-muted">
            CAPEX: {formatBRL(asset.capex)} · OPEX: {formatBRL(asset.opexAnual)}/ano
          </p>
        </div>
        <svg
          className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-faint space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted mb-1 block">Nome</label>
              <input
                type="text"
                value={asset.name}
                onChange={(e) => set('name', e.target.value)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
              />
            </div>
            <div>
              <label className="text-xs text-muted mb-1 block">Tipo</label>
              <select
                value={asset.type}
                onChange={(e) => set('type', e.target.value as AssetType)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
              >
                {ASSET_TYPES.map((t) => (
                  <option key={t} value={t}>{ASSET_ICONS[t]} {ASSET_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted mb-1 block">Custo de aquisição (CAPEX)</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                <input
                  type="number" min={0} step={1000}
                  value={asset.capex || ''}
                  onChange={(e) => set('capex', Number(e.target.value) || 0)}
                  className="w-full pl-8 pr-2 py-2 border border-outline rounded-xl text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted mb-1 block">Data de aquisição</label>
              <input
                type="date"
                value={asset.capexDate ?? ''}
                onChange={(e) => set('capexDate', e.target.value || undefined)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
              />
            </div>
            <div>
              <label className="text-xs text-muted mb-1 block">Custo anual (OPEX)</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted text-xs">R$</span>
                <input
                  type="number" min={0} step={100}
                  value={asset.opexAnual || ''}
                  onChange={(e) => set('opexAnual', Number(e.target.value) || 0)}
                  className="w-full pl-8 pr-2 py-2 border border-outline rounded-xl text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted mb-1 block">Depreciação ao ano (%)</label>
              <input
                type="number" min={0} max={100} step={1}
                value={asset.depreciacao ?? ''}
                onChange={(e) => set('depreciacao', Number(e.target.value) || undefined)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                placeholder="0"
              />
            </div>
          </div>
          <button
            onClick={onDelete}
            className="w-full text-xs text-red-500 dark:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10 py-2 rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Remover ativo
          </button>
        </div>
      )}
    </div>
  );
}

export default function AssetsPanel({ inputs, onChange }: Props) {
  const assets = inputs.assets ?? [];
  const totalCapex = assets.reduce((s, a) => s + a.capex, 0);
  const totalOpex  = assets.reduce((s, a) => s + a.opexAnual + (a.opexVariavel ?? 0), 0);
  const [expanded, setExpanded] = useState(false);

  const setAssets = (a: AssetItem[]) => onChange({ ...inputs, assets: a });

  const addAsset = () =>
    setAssets([...assets, { id: genId(), name: '', type: 'outros', capex: 0, opexAnual: 0 }]);

  const updateAsset = (id: string, a: AssetItem) =>
    setAssets(assets.map((x) => (x.id === id ? a : x)));

  const deleteAsset = (id: string) =>
    setAssets(assets.filter((x) => x.id !== id));

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">
            Ativos ({assets.length})
          </span>
        </div>
        <div className="flex items-center gap-3">
          {assets.length > 0 && (
            <span className="text-xs text-muted">OPEX: {formatBRL(totalOpex)}/ano</span>
          )}
          <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-3 border-t border-faint">
          {/* Resumo */}
          {assets.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-card-alt border border-faint p-3 text-center">
                <p className="text-xs text-muted">CAPEX total</p>
                <p className="text-sm font-bold text-heading">{formatBRL(totalCapex)}</p>
              </div>
              <div className="rounded-xl bg-red-50 border-red-100 dark:bg-ctp-red/10 dark:border-ctp-red/20 border p-3 text-center">
                <p className="text-xs text-muted">OPEX anual total</p>
                <p className="text-sm font-bold text-red-600 dark:text-ctp-red">{formatBRL(totalOpex)}</p>
              </div>
            </div>
          )}

          <div className="mt-1 space-y-2">
            {assets.map((a) => (
              <AssetCard
                key={a.id}
                asset={a}
                onUpdate={(updated) => updateAsset(a.id, updated)}
                onDelete={() => deleteAsset(a.id)}
              />
            ))}
          </div>

          <button
            onClick={addAsset}
            className="w-full border-2 border-dashed border-outline rounded-xl py-2.5 text-sm text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Adicionar ativo
          </button>

          <p className="text-xs text-muted text-center">
            O OPEX é descontado do rendimento anualmente na projeção.
          </p>
        </div>
      )}
    </div>
  );
}

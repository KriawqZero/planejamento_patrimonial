import { useState } from 'react';
import type { TimelineEvent, EventType, ScenarioInputs } from '../types';
import { formatBRL } from '../utils/format';

interface Props {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const EVENT_LABELS: Record<EventType, string> = {
  aporte:          'Aporte',
  retirada:        'Retirada',
  compra_ativo:    'Compra de ativo',
  venda_ativo:     'Venda de ativo',
  choque_retorno:  'Choque de retorno',
  mudanca_gasto:   'Mudança de gasto mensal',
  mudanca_pais:    'Mudança de país/moeda',
  fee_extra:       'Taxa extra',
};

const EVENT_ICONS: Record<EventType, string> = {
  aporte:         '💰',
  retirada:       '💸',
  compra_ativo:   '🏠',
  venda_ativo:    '🤝',
  choque_retorno: '📉',
  mudanca_gasto:  '📊',
  mudanca_pais:   '🌍',
  fee_extra:      '💳',
};

const EVENT_TYPES = Object.keys(EVENT_LABELS) as EventType[];

const VALUE_LABEL: Record<EventType, string> = {
  aporte:         'Valor aportado (R$)',
  retirada:       'Valor retirado (R$)',
  compra_ativo:   'Custo total (R$)',
  venda_ativo:    'Receita da venda (R$)',
  choque_retorno: 'Choque no retorno (pp, ex: -10)',
  mudanca_gasto:  'Novo gasto mensal (R$)',
  mudanca_pais:   'Taxa (R$/moeda)',
  fee_extra:      'Valor da taxa (R$)',
};

function EventRow({
  ev,
  onUpdate,
  onDelete,
}: {
  ev: TimelineEvent;
  onUpdate: (e: TimelineEvent) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const set = <K extends keyof TimelineEvent>(key: K, value: TimelineEvent[K]) =>
    onUpdate({ ...ev, [key]: value });

  return (
    <div className="rounded-xl border border-outline bg-card overflow-hidden">
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-card-alt transition-colors"
        onClick={() => setEditing(!editing)}
      >
        <span className="text-lg">{EVENT_ICONS[ev.type]}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-heading">
            {ev.description || EVENT_LABELS[ev.type]}
          </p>
          <p className="text-xs text-muted">
            {ev.date} · {EVENT_LABELS[ev.type]}
            {ev.value !== undefined && ` · ${['aporte','retirada','compra_ativo','venda_ativo','mudanca_gasto','fee_extra'].includes(ev.type) ? formatBRL(ev.value) : `${ev.value > 0 ? '+' : ''}${ev.value}pp`}`}
          </p>
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${editing ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {editing && (
        <div className="px-4 pb-4 pt-2 border-t border-faint space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted block mb-1">Data</label>
              <input type="date" value={ev.date} onChange={(e) => set('date', e.target.value)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1">Tipo</label>
              <select value={ev.type} onChange={(e) => set('type', e.target.value as EventType)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring">
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{EVENT_ICONS[t]} {EVENT_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs text-muted block mb-1">Descrição</label>
              <input type="text" value={ev.description} onChange={(e) => set('description', e.target.value)}
                placeholder={EVENT_LABELS[ev.type]}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-muted block mb-1">{VALUE_LABEL[ev.type]}</label>
              <input type="number" step={ev.type === 'choque_retorno' ? 1 : 100}
                value={ev.value ?? ''}
                onChange={(e) => set('value', Number(e.target.value) || undefined)}
                className="w-full border border-outline rounded-xl px-3 py-2 text-sm bg-input text-heading focus:outline-none focus:ring-2 focus:ring-input-ring"
                placeholder="0" />
            </div>
          </div>
          <button onClick={onDelete}
            className="w-full text-xs text-red-500 dark:text-ctp-red hover:bg-red-50 dark:hover:bg-ctp-red/10 py-2 rounded-xl transition-colors flex items-center justify-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Remover evento
          </button>
        </div>
      )}
    </div>
  );
}

export default function EventsPanel({ inputs, onChange }: Props) {
  const events = (inputs.events ?? []).slice().sort((a, b) => a.date.localeCompare(b.date));
  const [expanded, setExpanded] = useState(false);

  const setEvents = (e: TimelineEvent[]) => onChange({ ...inputs, events: e });

  const addEvent = () => {
    const today = new Date().toISOString().split('T')[0];
    setEvents([
      ...events,
      { id: genId(), date: today, type: 'aporte', description: '', value: 0 },
    ]);
  };

  const updateEvent = (id: string, ev: TimelineEvent) =>
    setEvents(events.map((e) => (e.id === id ? ev : e)));

  const deleteEvent = (id: string) =>
    setEvents(events.filter((e) => e.id !== id));

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-outline overflow-hidden">
      <button
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-card-alt transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="font-semibold text-heading text-sm uppercase tracking-wider">
            Eventos ({events.length})
          </span>
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-2 border-t border-faint">
          <p className="text-xs text-muted mt-3">
            Eventos são aplicados na ordem cronológica e alteram os cálculos a partir da data informada.
          </p>
          <div className="space-y-2 mt-2">
            {events.map((ev) => (
              <EventRow
                key={ev.id}
                ev={ev}
                onUpdate={(updated) => updateEvent(ev.id, updated)}
                onDelete={() => deleteEvent(ev.id)}
              />
            ))}
          </div>
          <button
            onClick={addEvent}
            className="w-full border-2 border-dashed border-outline rounded-xl py-2.5 text-sm text-muted hover:border-brand hover:text-brand hover:bg-brand/5 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Adicionar evento
          </button>
        </div>
      )}
    </div>
  );
}

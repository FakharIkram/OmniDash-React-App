import { X, Settings2, Link, Palette, Type, Hash } from 'lucide-react';

import { useDashboardStore } from '@/store/useDashboardStore';
import { cn } from '@/utils/helpers';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const COLOR_SWATCHES = [
  { label: 'Indigo',   value: '#6366f1' },
  { label: 'Blue',     value: '#3b82f6' },
  { label: 'Cyan',     value: '#06b6d4' },
  { label: 'Emerald',  value: '#10b981' },
  { label: 'Amber',    value: '#f59e0b' },
  { label: 'Rose',     value: '#f43f5e' },
  { label: 'Violet',   value: '#8b5cf6' },
  { label: 'Slate',    value: '#64748b' },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Section wrapper with a label — keeps each form group visually separated. */
function Section({ icon, title, children }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

/** Shared text input style. */
function EditorInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={cn(
        'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2',
        'text-xs text-slate-700 placeholder:text-slate-300',
        'outline-none transition-all duration-150',
        'focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100',
      )}
    />
  );
}

/** Empty state shown when no widget is selected. */
function EmptyEditor() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
        <Settings2 size={20} className="text-slate-300" />
      </div>
      <p className="text-xs font-semibold text-slate-400">
        No widget selected
      </p>
      <p className="text-[11px] leading-relaxed text-slate-300">
        Click any widget on the canvas to open its configuration panel here.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function WidgetEditor() {
  // --------------------------------------------------------------------------
  // Store
  // --------------------------------------------------------------------------
  const selectedWidgetId = useDashboardStore((s) => s.selectedWidgetId);
  const widgets          = useDashboardStore((s) => s.widgets);
  const updateWidget     = useDashboardStore((s) => s.updateWidget);
  const selectWidget     = useDashboardStore((s) => s.selectWidget);

  const widget = selectedWidgetId ? widgets[selectedWidgetId] : null;

  // --------------------------------------------------------------------------
  // Handlers — all write directly to the Zustand store (no local form state)
  // --------------------------------------------------------------------------
  const handleTitleChange = (e) =>
    updateWidget(selectedWidgetId, { title: e.target.value });

  const handleMetricChange = (e) =>
    updateWidget(selectedWidgetId, {
      config: { metricValue: e.target.value },
    });

  const handleEndpointChange = (e) =>
    updateWidget(selectedWidgetId, { endpoint: e.target.value });

  const handleColorChange = (color) =>
    updateWidget(selectedWidgetId, { config: { color } });

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------
  return (
    <aside
      className={cn(
        'flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-white',
        'transition-all duration-300',
      )}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Header                                                              */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50">
            <Settings2 size={12} className="text-indigo-500" />
          </div>
          <span className="text-xs font-bold text-slate-700">
            {widget ? 'Widget Config' : 'Editor'}
          </span>
        </div>

        {/* Close button — only shown when a widget is active */}
        {widget && (
          <button
            onClick={() => selectWidget(null)}
            aria-label="Close editor"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Body                                                                */}
      {/* ------------------------------------------------------------------ */}
      {!widget ? (
        <EmptyEditor />
      ) : (
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">

          {/* Widget type badge */}
          <div className="flex items-center gap-2">
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: widget.config?.color ?? '#6366f1' }}
            >
              {widget.type}
            </span>
            <span className="font-mono text-[9px] text-slate-300 truncate">
              {widget.id}
            </span>
          </div>

          {/* ── Metadata ───────────────────────────────────────────────── */}
          <Section icon={<Type size={12} className="text-slate-400" />} title="Metadata">
            <EditorInput
              value={widget.title}
              onChange={handleTitleChange}
              placeholder="Widget title"
            />
            <EditorInput
              value={widget.description ?? ''}
              onChange={(e) =>
                updateWidget(selectedWidgetId, { description: e.target.value })
              }
              placeholder="Short description (optional)"
            />
          </Section>

          {/* ── Metric Value (stat cards only) ─────────────────────────── */}
          {widget.type === 'stat' && (
            <Section icon={<Hash size={12} className="text-slate-400" />} title="Metric">
              <EditorInput
                value={widget.config?.metricValue ?? ''}
                onChange={handleMetricChange}
                placeholder="e.g. 24,521"
              />
              <p className="text-[10px] text-slate-300">
                This value is displayed as the main number on the stat card.
              </p>
            </Section>
          )}

          {/* ── Data Source ────────────────────────────────────────────── */}
          <Section icon={<Link size={12} className="text-slate-400" />} title="Data Source">
            <EditorInput
              value={widget.endpoint ?? ''}
              onChange={handleEndpointChange}
              placeholder="https://api.example.com/data"
            />
            <p className="text-[10px] text-slate-300">
              The widget will fetch JSON from this endpoint when connected.
            </p>
          </Section>

          {/* ── Theme Color ────────────────────────────────────────────── */}
          <Section icon={<Palette size={12} className="text-slate-400" />} title="Theme Color">
            <div className="grid grid-cols-8 gap-1.5">
              {COLOR_SWATCHES.map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => handleColorChange(value)}
                  aria-label={label}
                  title={label}
                  className={cn(
                    'h-6 w-6 rounded-full transition-all duration-150',
                    'hover:scale-110 active:scale-95',
                    widget.config?.color === value
                      ? 'ring-2 ring-offset-2 ring-slate-400 scale-110'
                      : '',
                  )}
                  style={{ backgroundColor: value }}
                />
              ))}
            </div>

            {/* Hex input for custom color */}
            <div className="flex items-center gap-2 mt-1">
              <div
                className="h-6 w-6 shrink-0 rounded-full border border-slate-200"
                style={{ backgroundColor: widget.config?.color ?? '#6366f1' }}
              />
              <EditorInput
                value={widget.config?.color ?? '#6366f1'}
                onChange={(e) => handleColorChange(e.target.value)}
                placeholder="#6366f1"
              />
            </div>
          </Section>

        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Footer — shown only when editing                                    */}
      {/* ------------------------------------------------------------------ */}
      {widget && (
        <div className="shrink-0 border-t border-slate-100 px-4 py-3">
          <button
            onClick={() => selectWidget(null)}
            className={cn(
              'w-full rounded-lg py-2 text-xs font-semibold',
              'bg-slate-100 text-slate-500 transition-colors',
              'hover:bg-slate-200 hover:text-slate-700',
            )}
          >
            Done Editing
          </button>
        </div>
      )}
    </aside>
  );
}
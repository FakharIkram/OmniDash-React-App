import { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard, Save, FolderOpen,
  Plus, Trash2, ChevronDown, Check, Clock,
} from 'lucide-react';

import { useDashboardStore } from '@/store/useDashboardStore';
import { cn } from '@/utils/helpers';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(isoString) {
  if (!isoString) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(isoString));
}

// ---------------------------------------------------------------------------
// DashboardManager
// ---------------------------------------------------------------------------

export default function DashboardManager() {
  const dashboards           = useDashboardStore((s) => s.dashboards);
  const activeDashboardId    = useDashboardStore((s) => s.activeDashboardId);
  const widgets              = useDashboardStore((s) => s.widgets);
  const saveCurrentDashboard = useDashboardStore((s) => s.saveCurrentDashboard);
  const loadDashboard        = useDashboardStore((s) => s.loadDashboard);
  const deleteDashboard      = useDashboardStore((s) => s.deleteDashboard);
  const createNewDashboard   = useDashboardStore((s) => s.createNewDashboard);

  // Local UI state — transient, no Zustand needed
  const [isOpen,     setIsOpen]     = useState(false);
  const [saveName,   setSaveName]   = useState('');
  const [savedFlash, setSavedFlash] = useState(false);

  const panelRef  = useRef(null);
  const inputRef  = useRef(null);

  const dashboardList = Object.values(dashboards).sort(
    (a, b) => new Date(b.savedAt) - new Date(a.savedAt),
  );

  const activeDashboard     = activeDashboardId ? dashboards[activeDashboardId] : null;
  const activeDashboardName = activeDashboard?.name ?? '';

  // Close panel on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleToggle() {
    if (!isOpen) setSaveName(activeDashboardName);
    setIsOpen((o) => !o);
  }

  // ── Handlers ───────────────────────────────────────────────────────────

  function handleSave() {
    if (!saveName.trim()) return;
    saveCurrentDashboard(saveName);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  }

  function handleLoad(id) {
    if (id === activeDashboardId) { setIsOpen(false); return; }

    // Auto-save current canvas before switching away
    const widgetCount = Object.keys(widgets).length;
    if (widgetCount > 0) {
      if (activeDashboardId) {
        // Overwrite the existing saved dashboard silently
        saveCurrentDashboard(dashboards[activeDashboardId]?.name ?? 'Untitled');
      } else {
        // Never saved — auto-save with a timestamp name
        const autoName = `Dashboard ${new Date().toLocaleString('en-US', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        })}`;
        saveCurrentDashboard(autoName);
      }
    }

    loadDashboard(id);
    setIsOpen(false);
  }

  function handleDelete(e, id) {
    e.stopPropagation();
    deleteDashboard(id);
  }

  function handleNew() {
    const widgetCount   = Object.keys(widgets).length;
    const hasUnsavedWork = widgetCount > 0 && !activeDashboardId;
    const hasChanges     = widgetCount > 0 && activeDashboardId;

    if (hasUnsavedWork) {
      // Canvas has widgets but was never saved — auto-save with a timestamp name
      const autoName = `Dashboard ${new Date().toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      })}`;
      saveCurrentDashboard(autoName);
    } else if (hasChanges) {
      // Canvas was previously saved — silently update it before clearing
      const activeName = activeDashboardId
        ? dashboards[activeDashboardId]?.name ?? 'Untitled'
        : 'Untitled';
      saveCurrentDashboard(activeName);
    }

    createNewDashboard();
    setIsOpen(false);
  }

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="relative" ref={panelRef}>

      {/* Trigger button */}
      <button
        onClick={handleToggle}
        className={cn(
          'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium',
          'transition-all duration-150 shadow-sm',
          isOpen
            ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
        )}
      >
        <LayoutDashboard size={13} className={isOpen ? 'text-indigo-500' : 'text-slate-400'} />
        <span className="max-w-[120px] truncate">
          {activeDashboard ? activeDashboard.name : 'Unsaved Dashboard'}
        </span>
        <ChevronDown
          size={12}
          className={cn('transition-transform duration-200', isOpen && 'rotate-180')}
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className={cn(
          'absolute left-0 top-full z-50 mt-2 w-72',
          'rounded-xl border border-slate-200 bg-white shadow-xl',
          'flex flex-col overflow-hidden',
        )}>

          {/* ── Save section ─────────────────────────────────────── */}
          <div className="border-b border-slate-100 p-3">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Save Current
            </p>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                placeholder="Dashboard name…"
                className={cn(
                  'flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5',
                  'text-xs text-slate-700 placeholder:text-slate-300',
                  'outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100',
                  'transition-all duration-150',
                )}
              />
              <button
                onClick={handleSave}
                disabled={!saveName.trim()}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                  'transition-all duration-150',
                  savedFlash
                    ? 'bg-emerald-500 text-white'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed',
                )}
              >
                {savedFlash
                  ? <><Check size={12} /> Saved</>
                  : <><Save size={12} /> Save</>}
              </button>
            </div>
          </div>

          {/* ── New dashboard ────────────────────────────────────── */}
          <button
            onClick={handleNew}
            className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
          >
            <Plus size={13} className="text-slate-400" />
            New blank dashboard
          </button>

          {/* ── Saved dashboards list ────────────────────────────── */}
          <div className="flex flex-col">
            <p className="px-3 pt-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Saved ({dashboardList.length})
            </p>

            {dashboardList.length === 0 ? (
              <div className="flex flex-col items-center gap-1 px-3 py-5 text-center">
                <FolderOpen size={20} className="text-slate-200" />
                <p className="text-[11px] text-slate-300">No saved dashboards yet</p>
              </div>
            ) : (
              <ul className="max-h-48 overflow-y-auto">
                {dashboardList.map((dash) => {
                  const isActive = dash.id === activeDashboardId;
                  return (
                    <li key={dash.id}>
                      <button
                        onClick={() => handleLoad(dash.id)}
                        className={cn(
                          'group flex w-full items-center gap-2 px-3 py-2 text-left',
                          'transition-colors duration-100',
                          isActive
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'hover:bg-slate-50 text-slate-600',
                        )}
                      >
                        {/* Active indicator */}
                        <div className={cn(
                          'h-1.5 w-1.5 shrink-0 rounded-full',
                          isActive ? 'bg-indigo-500' : 'bg-slate-200',
                        )} />

                        <div className="flex flex-1 flex-col min-w-0">
                          <span className="truncate text-xs font-semibold">
                            {dash.name}
                          </span>
                          <span className="flex items-center gap-0.5 text-[9px] text-slate-400">
                            <Clock size={8} />
                            {formatDate(dash.savedAt)}
                            <span className="mx-1 text-slate-200">·</span>
                            {Object.keys(dash.widgets).length} widget{Object.keys(dash.widgets).length !== 1 ? 's' : ''}
                          </span>
                        </div>

                        {/* Delete button */}
                        <button
                          onClick={(e) => handleDelete(e, dash.id)}
                          className={cn(
                            'shrink-0 rounded-md p-1 opacity-0 transition-all',
                            'group-hover:opacity-100 hover:bg-red-50 hover:text-red-500',
                            'text-slate-300',
                          )}
                          aria-label={`Delete ${dash.name}`}
                        >
                          <Trash2 size={11} />
                        </button>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
// Global Tailwind styles — must be imported once at the root.
import './index.css';

import { LayoutDashboard } from 'lucide-react';

import { useDashboardStore } from '@/store/useDashboardStore';
import DashboardCanvas from '@/features/canvas/DashboardCanvas';
import Toolbox from '@/features/toolbox/Toolbox';
import WidgetEditor from '@/features/editor/WidgetEditor';
import DashboardManager from '@/features/toolbox/DashboardManager';
import { cn } from '@/utils/helpers';

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

/**
 * App — Root layout shell.
 *
 * Responsible only for composing the three structural regions:
 *   ┌──────────────────────────────┐
 *   │  Navbar  (fixed height)      │
 *   ├──────────────────────────────┤
 *   │  Toolbox (fixed height)      │
 *   ├──────────────────────────────┤
 *   │                              │
 *   │  DashboardCanvas (flex-1)    │
 *   │                              │
 *   └──────────────────────────────┘
 *
 * No business logic lives here — all state is in the Zustand store.
 */
export default function App() {
  const selectedWidgetId = useDashboardStore((s) => s.selectedWidgetId);
  const isEditorOpen = !!selectedWidgetId;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-100 font-sans antialiased">

      {/* ------------------------------------------------------------------ */}
      {/* Navbar                                                              */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600">
            <LayoutDashboard size={14} className="text-white" aria-hidden />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-800">
            OmniDash
            <span className="ml-1.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-500">
              v1
            </span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Editor open indicator */}
          {isEditorOpen && (
            <span className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-500">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Editing widget
            </span>
          )}
          {/* Dashboard switcher */}
          <DashboardManager />
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Toolbox bar                                                         */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white/80 px-5 py-2.5 backdrop-blur-sm">
        <Toolbox />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Main area — Canvas + Editor side by side                            */}
      {/* ------------------------------------------------------------------ */}
      <main className="flex flex-1 overflow-hidden">

        {/* Canvas — grows to fill all available space */}
        <div className="flex flex-1 overflow-hidden">
          <DashboardCanvas />
        </div>

        {/* Editor sidebar — slides in when a widget is selected */}
        <div
          className={cn(
            'transition-all duration-300 ease-in-out overflow-hidden',
            isEditorOpen ? 'w-80 opacity-100' : 'w-0 opacity-0',
          )}
        >
          <WidgetEditor />
        </div>

      </main>
    </div>
  );
}
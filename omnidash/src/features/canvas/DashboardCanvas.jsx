import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

import { useCallback, useEffect, useRef, useState } from 'react';
import GridLayout from 'react-grid-layout';
import { GripHorizontal, X, Settings2, LayoutDashboard } from 'lucide-react';

import { useDashboardStore } from '@/store/useDashboardStore';
import { cn } from '@/utils/helpers';
import WidgetResolver from '@/features/canvas/WidgetResolver';

// ---------------------------------------------------------------------------
// Grid setup
// ---------------------------------------------------------------------------

/** Total column count for the grid. */
const GRID_COLS = 12;

/** Row height in pixels. */
const ROW_HEIGHT = 80;

// ---------------------------------------------------------------------------
// Sub-component: WidgetCard
// ---------------------------------------------------------------------------

/**
 * WidgetCard
 * Wraps every grid item with a card shell, drag handle, action buttons, and
 * a click-to-edit affordance.
 */
function WidgetCard({ widget, isSelected, onSelect, onRemove, children }) {
  return (
    <div
      className={cn(
        // Base card shell
        'group relative flex h-full w-full flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-all duration-200',
        // Idle → selected ring transition
        isSelected
          ? 'border-indigo-500 shadow-indigo-100 shadow-md ring-2 ring-indigo-500/30'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-md',
      )}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Card Header — drag handle + title + actions                         */}
      {/* ------------------------------------------------------------------ */}
      <header
        className={cn(
          'drag-handle flex shrink-0 cursor-grab items-center gap-2 border-b px-3 py-2 active:cursor-grabbing',
          isSelected
            ? 'border-indigo-100 bg-indigo-50/60'
            : 'border-slate-100 bg-slate-50/80',
        )}
      >
        {/* Grip icon — visual affordance for dragging */}
        <GripHorizontal
          size={14}
          className="shrink-0 text-slate-400"
          aria-hidden
        />

        {/* Widget title */}
        <span className="flex-1 truncate text-xs font-semibold tracking-wide text-slate-600">
          {widget.title}
        </span>

        {/* Action buttons — visible on group-hover or when selected */}
        <div
          className={cn(
            'flex items-center gap-1 transition-opacity duration-150',
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
          )}
          // Prevent header clicks from bubbling to the card's onSelect handler.
          onClick={(e) => e.stopPropagation()}
        >
          {/* Edit / Configure */}
          <button
            onClick={onSelect}
            aria-label={`Configure ${widget.title}`}
            className={cn(
              'rounded-md p-1 transition-colors duration-150',
              isSelected
                ? 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'
                : 'text-slate-400 hover:bg-slate-200 hover:text-slate-600',
            )}
          >
            <Settings2 size={13} />
          </button>

          {/* Delete */}
          <button
            onClick={onRemove}
            aria-label={`Remove ${widget.title}`}
            className="rounded-md p-1 text-slate-400 transition-colors duration-150 hover:bg-red-50 hover:text-red-500"
          >
            <X size={13} />
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Card Body — chart / content area                                    */}
      {/* ------------------------------------------------------------------ */}
      <div
        className="flex flex-1 cursor-pointer items-center justify-center overflow-hidden p-3"
        onClick={onSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect()}
        aria-label={`Select ${widget.title}`}
      >
        {children ?? (
          <span className="text-xs text-slate-400">
            {widget.type} — no renderer yet
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-component: EmptyState
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
        <LayoutDashboard size={28} className="text-slate-400" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-700">
          Your canvas is empty
        </p>
        <p className="max-w-xs text-xs text-slate-400">
          Open the Toolbox on the left and drag a widget onto the canvas to get
          started.
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component: DashboardCanvas
// ---------------------------------------------------------------------------

/**
 * DashboardCanvas
 *
 * The primary drag-and-drop grid surface. Reads `layout` and `widgets` from
 * the Zustand store and delegates all mutations back through store actions.
 *
 * Responsibilities
 * ────────────────
 * • Render the responsive RGL grid
 * • Sync layout changes (drag/resize) → store via updateLayout
 * • Provide per-card select and remove affordances
 * • Show an empty-state prompt when the canvas has no widgets
 *
 * Not responsible for
 * ───────────────────
 * • Rendering chart content (delegated to WidgetRenderer, coming soon)
 * • Editor panel UI (lives in features/editor)
 */
export default function DashboardCanvas() {
  // --------------------------------------------------------------------------
  // Store subscriptions
  // --------------------------------------------------------------------------
  const layout           = useDashboardStore((s) => s.layout);
  const widgets          = useDashboardStore((s) => s.widgets);
  const selectedWidgetId = useDashboardStore((s) => s.selectedWidgetId);
  const updateLayout     = useDashboardStore((s) => s.updateLayout);
  const removeWidget     = useDashboardStore((s) => s.removeWidget);
  const selectWidget     = useDashboardStore((s) => s.selectWidget);

  // --------------------------------------------------------------------------
  // Container width — measured via ResizeObserver so the grid fills its parent
  // --------------------------------------------------------------------------
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(1200);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // --------------------------------------------------------------------------
  // Handlers
  // --------------------------------------------------------------------------
  const handleLayoutChange = useCallback(
    (newLayout) => { updateLayout(newLayout); },
    [updateLayout],
  );

  const handleSelectWidget = useCallback(
    (id) => { selectWidget(selectedWidgetId === id ? null : id); },
    [selectWidget, selectedWidgetId],
  );

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------
  if (layout.length === 0) {
    return (
      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto bg-slate-50/70 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]"
      >
        <EmptyState />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex-1 overflow-auto',
        'bg-slate-50/70 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]',
      )}
    >
      <GridLayout
        layout={layout}
        cols={GRID_COLS}
        rowHeight={ROW_HEIGHT}
        width={containerWidth}
        draggableHandle=".drag-handle"
        onLayoutChange={handleLayoutChange}
        resizeHandles={['se']}
        margin={[16, 16]}
        containerPadding={[20, 20]}
        useCSSTransforms
      >
        {layout.map(({ i }) => {
          const widget = widgets[i];
          if (!widget) return null;

          return (
            <div key={i}>
              <WidgetCard
                widget={widget}
                isSelected={selectedWidgetId === i}
                onSelect={() => handleSelectWidget(i)}
                onRemove={() => removeWidget(i)}
              >
                <WidgetResolver widget={widget} />
              </WidgetCard>
            </div>
          );
        })}
      </GridLayout>
    </div>
  );
}
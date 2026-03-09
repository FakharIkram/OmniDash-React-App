import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_WIDGET_SIZE = { w: 4, h: 3 };

const WIDGET_DEFAULTS_BY_TYPE = {
  line:  { title: 'Line Chart',  color: '#6366f1' },
  bar:   { title: 'Bar Chart',   color: '#22c55e' },
  pie:   { title: 'Pie Chart',   color: '#f59e0b' },
  stat:  { title: 'Stat Card',   color: '#0ea5e9' },
};

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useDashboardStore = create(
  persist(
    (set) => ({
      // -----------------------------------------------------------------------
      // Canvas state (active working surface)
      // -----------------------------------------------------------------------
      layout:   [],
      widgets:  {},
      selectedWidgetId: null,

      // -----------------------------------------------------------------------
      // Multi-dashboard state
      // -----------------------------------------------------------------------

      /** Record<id, { id, name, layout, widgets, savedAt }> */
      dashboards: {},

      /** ID of the dashboard currently loaded on the canvas (null = unsaved) */
      activeDashboardId: null,

      // -----------------------------------------------------------------------
      // Widget actions
      // -----------------------------------------------------------------------

      addWidget: (type) =>
        set((state) => {
          const id       = generateId();
          const defaults = WIDGET_DEFAULTS_BY_TYPE[type] ?? { title: 'Widget', color: '#6366f1' };
          const maxY     = state.layout.reduce((acc, item) => Math.max(acc, item.y + item.h), 0);

          return {
            layout:  [...state.layout, { i: id, x: 0, y: maxY, ...DEFAULT_WIDGET_SIZE }],
            widgets: {
              ...state.widgets,
              [id]: {
                id,
                type,
                title:       defaults.title,
                description: '',
                endpoint:    '',
                config: { color: defaults.color, chartType: type },
              },
            },
          };
        }),

      updateLayout: (newLayout) => set({ layout: newLayout }),

      updateWidget: (id, updates) =>
        set((state) => {
          const existing = state.widgets[id];
          if (!existing) return state;
          return {
            widgets: {
              ...state.widgets,
              [id]: {
                ...existing,
                ...updates,
                config: { ...existing.config, ...(updates.config ?? {}) },
              },
            },
          };
        }),

      removeWidget: (id) =>
        set((state) => {
          const { [id]: _removed, ...remainingWidgets } = state.widgets;
          return {
            layout:           state.layout.filter((item) => item.i !== id),
            widgets:          remainingWidgets,
            selectedWidgetId: state.selectedWidgetId === id ? null : state.selectedWidgetId,
          };
        }),

      selectWidget: (id) => set({ selectedWidgetId: id }),

      // -----------------------------------------------------------------------
      // Dashboard management actions
      // -----------------------------------------------------------------------

      /**
       * saveCurrentDashboard
       * Persists the current canvas (layout + widgets) into the dashboards map.
       * If `activeDashboardId` already points to a saved dashboard, it is
       * overwritten (Save). Otherwise a new entry is created (Save As).
       *
       * @param {string} name - Display name for the dashboard
       */
      saveCurrentDashboard: (name) =>
        set((state) => {
          const id = state.activeDashboardId ?? generateId();
          const dashboard = {
            id,
            name:    name.trim() || 'Untitled Dashboard',
            layout:  state.layout,
            widgets: state.widgets,
            savedAt: new Date().toISOString(),
          };
          return {
            dashboards:        { ...state.dashboards, [id]: dashboard },
            activeDashboardId: id,
          };
        }),

      /**
       * loadDashboard
       * Replaces the current canvas with the layout and widgets from a saved
       * dashboard. Closes the editor panel to avoid stale selectedWidgetId.
       *
       * @param {string} id - Dashboard ID to load
       */
      loadDashboard: (id) =>
        set((state) => {
          const dashboard = state.dashboards[id];
          if (!dashboard) return state;
          return {
            layout:            dashboard.layout,
            widgets:           dashboard.widgets,
            activeDashboardId: id,
            selectedWidgetId:  null,
          };
        }),

      /**
       * deleteDashboard
       * Removes a saved dashboard. If the deleted one was active,
       * the canvas is cleared.
       *
       * @param {string} id
       */
      deleteDashboard: (id) =>
        set((state) => {
          const { [id]: _removed, ...remaining } = state.dashboards;
          const wasActive = state.activeDashboardId === id;
          return {
            dashboards:        remaining,
            activeDashboardId: wasActive ? null : state.activeDashboardId,
            layout:            wasActive ? [] : state.layout,
            widgets:           wasActive ? {} : state.widgets,
            selectedWidgetId:  wasActive ? null : state.selectedWidgetId,
          };
        }),

      /**
       * createNewDashboard
       * Clears the canvas entirely so the user starts fresh.
       * Does NOT delete any saved dashboards.
       */
      createNewDashboard: () =>
        set({
          layout:            [],
          widgets:           {},
          activeDashboardId: null,
          selectedWidgetId:  null,
        }),
    }),

    {
      name:    'omnidash-store',
      version: 2,
      partialize: (state) => ({
        layout:            state.layout,
        widgets:           state.widgets,
        dashboards:        state.dashboards,
        activeDashboardId: state.activeDashboardId,
      }),
    },
  ),
);
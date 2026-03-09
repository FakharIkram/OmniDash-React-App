import { useQuery } from '@tanstack/react-query';
import { fetchWidgetData } from '@/api/mockApi';

/**
 * useWidgetData
 *
 * Fetches and caches live data for a single widget using TanStack Query.
 * Automatically refetches every 5 seconds to simulate a live dashboard.
 *
 * @param {string} widgetId    - Unique widget ID (used as part of the query key)
 * @param {string} widgetType  - Widget type passed to the mock API generator
 * @returns {{ data, isLoading, isError, isFetching }}
 *
 * @example
 * const { data, isLoading } = useWidgetData(widget.id, widget.type);
 */
export function useWidgetData(widgetId, widgetType) {
  return useQuery({
    // Scoped query key — each widget has its own independent cache entry.
    // Changing widgetId automatically triggers a fresh fetch.
    queryKey: ['widgetData', widgetId],

    queryFn:  () => fetchWidgetData(widgetId, widgetType),

    // Refetch every 5 s so the dashboard feels "live"
    refetchInterval: 5_000,

    // Keep stale data visible while revalidating in the background.
    // This prevents the widget from flickering back to a loading skeleton
    // on every 5-second refresh cycle.
    staleTime: 4_000,

    // Retry once on error before showing the error state.
    retry: 1,
  });
}
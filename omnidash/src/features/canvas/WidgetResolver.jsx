import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

import { cn } from '@/utils/helpers';
import { useWidgetData } from '@/hooks/useWidgetData';
import {
  ResponsiveBarChart,
  ResponsiveLineChart,
  ResponsivePieChart,
} from '@/components/charts/DashboardCharts';

function Skeleton({ className }) {
  return (
    <div className={cn('animate-pulse rounded-md bg-slate-100', className)} />
  );
}

function ErrorState() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 select-none">
      <AlertCircle size={18} className="text-red-300" />
      <p className="text-[10px] font-medium text-red-400">Failed to load data</p>
    </div>
  );
}

function StatCard({ widget, data, isLoading }) {
  const color    = widget.config?.color ?? '#6366f1';
  const positive = !isLoading && (data?.change ?? 0) >= 0;

  return (
    <div className="flex h-full w-full flex-col justify-between p-1 select-none">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 truncate">{widget.title}</span>
        <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
      </div>

      <div className="mt-1">
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-24 mb-1" />
            <Skeleton className="h-3 w-16" />
          </>
        ) : (
          <>
            <p className="text-3xl font-bold tracking-tight" style={{ color }}>
              {widget.config?.metricValue || data?.value || '0'}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">live metric</p>
          </>
        )}
      </div>

      <div className="flex items-center gap-1 mt-1">
        {isLoading ? (
          <Skeleton className="h-4 w-16" />
        ) : (
          <>
            <span className={cn(
              'flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
              positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500',
            )}>
              {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {data?.change >= 0 ? '+' : ''}{data?.change}%
            </span>
            <span className="text-[10px] text-slate-400">{data?.label}</span>
          </>
        )}
      </div>
    </div>
  );
}

function BarChartWidget({ widget, data, isLoading }) {
  return (
    <div className="flex h-full w-full flex-col gap-1 p-1 select-none">
      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        {widget.title}
      </span>
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex h-full items-end gap-1 px-1">
            {[55, 80, 45, 90, 60, 75, 50].map((h, i) => (
              <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%` }} />
            ))}
          </div>
        ) : (
          <ResponsiveBarChart data={data} color={widget.config?.color ?? '#6366f1'} />
        )}
      </div>
    </div>
  );
}

function LineChartWidget({ widget, data, isLoading }) {
  return (
    <div className="flex h-full w-full flex-col gap-1 p-1 select-none">
      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        {widget.title}
      </span>
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex h-full flex-col justify-end gap-1">
            <Skeleton className="h-1 w-full" />
            <Skeleton className="h-1 w-4/5" />
            <Skeleton className="h-1 w-3/5" />
          </div>
        ) : (
          <ResponsiveLineChart data={data} color={widget.config?.color ?? '#6366f1'} />
        )}
      </div>
    </div>
  );
}

function PieChartWidget({ widget, data, isLoading }) {
  return (
    <div className="flex h-full w-full flex-col gap-1 p-1 select-none">
      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">
        {widget.title}
      </span>
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Skeleton className="h-20 w-20 rounded-full" />
          </div>
        ) : (
          <ResponsivePieChart data={data} color={widget.config?.color ?? '#6366f1'} />
        )}
      </div>
    </div>
  );
}

function UnknownWidget({ widget }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <p className="text-xs text-slate-400">Unknown type: {widget.type}</p>
    </div>
  );
}

const WIDGET_MAP = {
  stat: StatCard,
  bar:  BarChartWidget,
  line: LineChartWidget,
  pie:  PieChartWidget,
};

export default function WidgetResolver({ widget }) {
  const { data, isLoading, isError } = useWidgetData(widget.id, widget.type);

  if (!widget) return null;
  if (isError)  return <ErrorState />;

  const Component = WIDGET_MAP[widget.type] ?? UnknownWidget;
  return <Component widget={widget} data={data} isLoading={isLoading} />;
}
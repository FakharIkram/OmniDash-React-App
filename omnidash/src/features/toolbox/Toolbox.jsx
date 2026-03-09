import { BarChart2, LineChart, PieChart, Hash, Plus } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';
import { cn } from '@/utils/helpers';

function ToolboxButton({ onClick, label, icon, color }) {
  return (
    <button
      onClick={onClick}
      aria-label={`Add ${label}`}
      className={cn(
        'flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white',
        'px-3 py-1.5 text-xs font-medium text-slate-600',
        'shadow-sm transition-all duration-150 hover:shadow-md active:scale-95',
        color,
      )}
    >
      {icon}
      {label}
      <Plus size={11} className="opacity-50" />
    </button>
  );
}

export default function Toolbox() {
  const addWidget = useDashboardStore((s) => s.addWidget);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 mr-1">
        Add
      </span>

      <ToolboxButton
        label="Stat Card"
        onClick={() => addWidget('stat')}
        color="hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700"
        icon={<Hash size={13} className="text-sky-500" />}
      />
      <ToolboxButton
        label="Bar Chart"
        onClick={() => addWidget('bar')}
        color="hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700"
        icon={<BarChart2 size={13} className="text-emerald-500" />}
      />
      <ToolboxButton
        label="Line Chart"
        onClick={() => addWidget('line')}
        color="hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
        icon={<LineChart size={13} className="text-indigo-500" />}
      />
      <ToolboxButton
        label="Pie Chart"
        onClick={() => addWidget('pie')}
        color="hover:bg-amber-50 hover:border-amber-300 hover:text-amber-700"
        icon={<PieChart size={13} className="text-amber-500" />}
      />
    </div>
  );
}
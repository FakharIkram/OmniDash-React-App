import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// ---------------------------------------------------------------------------
// Shared tooltip style
// ---------------------------------------------------------------------------

const TOOLTIP_STYLE = {
  contentStyle: {
    backgroundColor: '#fff',
    border:          '1px solid #e2e8f0',
    borderRadius:    '8px',
    fontSize:        '11px',
    boxShadow:       '0 4px 6px -1px rgb(0 0 0 / 0.07)',
  },
  labelStyle:   { fontWeight: 600, color: '#475569' },
  itemStyle:    { color: '#64748b' },
};

const AXIS_STYLE = {
  tick:     { fontSize: 10, fill: '#94a3b8' },
  axisLine: { stroke: '#e2e8f0' },
  tickLine: false,
};

// ---------------------------------------------------------------------------
// ResponsiveBarChart
// ---------------------------------------------------------------------------

/**
 * @param {{ data: Array<{name:string, value:number}>, color: string }} props
 */
export function ResponsiveBarChart({ data = [], color = '#6366f1' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name" {...AXIS_STYLE} />
        <YAxis {...AXIS_STYLE} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Bar
          dataKey="value"
          fill={color}
          radius={[4, 4, 0, 0]}
          maxBarSize={40}
          opacity={0.85}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ---------------------------------------------------------------------------
// ResponsiveLineChart
// ---------------------------------------------------------------------------

/**
 * @param {{ data: Array<{name:string, value:number, value2?:number}>, color: string }} props
 */
export function ResponsiveLineChart({ data = [], color = '#6366f1' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name" {...AXIS_STYLE} />
        <YAxis {...AXIS_STYLE} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend
          wrapperStyle={{ fontSize: '10px', paddingTop: '4px' }}
          iconType="circle"
          iconSize={6}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={{ r: 3, fill: color, strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
        <Line
          type="monotone"
          dataKey="value2"
          stroke={color}
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={false}
          opacity={0.5}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ---------------------------------------------------------------------------
// ResponsivePieChart
// ---------------------------------------------------------------------------

/**
 * @param {{ data: Array<{name:string, value:number}>, color: string }} props
 */
export function ResponsivePieChart({ data = [], color = '#6366f1' }) {
  // Generate tints of the base color for each segment
  const OPACITIES = [1, 0.65, 0.38];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="45%"
          outerRadius="70%"
          dataKey="value"
          paddingAngle={3}
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={color}
              opacity={OPACITIES[i] ?? 0.3}
            />
          ))}
        </Pie>
        <Tooltip
          {...TOOLTIP_STYLE}
          formatter={(value, name) => [`${value}`, name]}
        />
        <Legend
          wrapperStyle={{ fontSize: '10px' }}
          iconType="circle"
          iconSize={6}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
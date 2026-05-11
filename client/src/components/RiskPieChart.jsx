import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  'Low Risk': '#38bdf8',
  'Medium Risk': '#a78bfa',
  'High Risk': '#fb923c',
};

export function RiskPieChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
        No applications yet — charts will appear after you evaluate loans.
      </div>
    );
  }
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie dataKey="count" data={data} nameKey="_id" innerRadius={55} outerRadius={85} paddingAngle={3}>
            {data.map((entry) => (
              <Cell key={entry._id} fill={COLORS[entry._id] || '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #e2e8f0',
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

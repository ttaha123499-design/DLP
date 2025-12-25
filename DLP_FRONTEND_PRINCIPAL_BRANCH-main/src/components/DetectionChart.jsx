import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, Tooltip, Legend } from 'recharts';

export default function DetectionChart({ data }) {
  return (
    <div className="panel">
      <h3 className="panel-title">Detection timeline</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ left: 0, top: 4, right: 0 }}>
          <defs>
            <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="hour" />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="incidents"
            stroke="#dc2626"
            fillOpacity={1}
            fill="url(#colorIncidents)"
          />
          <Area
            type="monotone"
            dataKey="blocked"
            stroke="#16a34a"
            fillOpacity={1}
            fill="url(#colorBlocked)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}


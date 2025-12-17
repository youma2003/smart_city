import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { fetchSensors } from '@/services/api';

export function SensorAvailabilityChart() {
  const { data: sensors } = useQuery({ queryKey: ['sensors'], queryFn: fetchSensors });

  // Calculate mock district stats from sensors (or random if no district info available clearly)
  // Sensors have 'localisation'. Let's group by that.

  const districtData = (sensors || []).reduce((acc: any, sensor) => {
    const dist = sensor.localisation || 'Unknown';
    if (!acc[dist]) {
      acc[dist] = { name: dist, total: 0, active: 0 };
    }
    acc[dist].total += 1;
    if (sensor.statut === 'active') acc[dist].active += 1;
    return acc;
  }, {});

  const data = Object.values(districtData).map((d: any) => ({
    name: d.name,
    availability: d.total > 0 ? Math.round((d.active / d.total) * 100) : 0,
  })).slice(0, 5); // Limit to top 5 or so

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Sensor Availability by District
        </h3>
        <p className="text-sm text-muted-foreground">
          Active sensors percentage per area
        </p>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              horizontal={true}
              vertical={false}
            />
            <XAxis
              type="number"
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis
              type="category"
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              width={100}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--popover-foreground))',
              }}
              formatter={(value: number) => [`${value}%`, 'Availability']}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Bar dataKey="availability" radius={[0, 4, 4, 0]} maxBarSize={24}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.availability >= 90
                      ? 'hsl(var(--chart-2))'
                      : entry.availability >= 70
                        ? 'hsl(var(--chart-3))'
                        : 'hsl(var(--destructive))'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
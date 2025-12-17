import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useQuery } from "@tanstack/react-query";

const API_URL = 'http://localhost:5000';

export function Co2SavingsChart() {
  const { data: vehicleRoutes, isLoading } = useQuery({
    queryKey: ['best-vehicle-routes'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/best-vehicle-routes`);
      return res.json();
    }
  });

  if (isLoading) return <div className="p-5">Loading CO₂ data...</div>;

  // Group routes by month (simulated - in real app would come from backend)
  const monthlyData = [
    { month: 'Oct', savings: 420, vehicles: 10 },
    { month: 'Nov', savings: 550, vehicles: 12 },
    { month: 'Dec', savings: vehicleRoutes?.summary?.totalCo2Saved || 507, vehicles: 12 },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          CO₂ Savings from Autonomous Vehicles
        </h3>
        <p className="text-sm text-muted-foreground">
          Monthly environmental impact - Total: {vehicleRoutes?.summary?.totalCo2Saved?.toFixed(1)} kg saved
        </p>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tickMargin={10} />
            <YAxis yAxisId="left" tickMargin={10} tickFormatter={v => `${v}kg`} />
            <YAxis yAxisId="right" orientation="right" tickMargin={10} />
            <Tooltip />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="savings"
              name="CO₂ Saved (kg)"
              stroke="#22c55e"
              strokeWidth={3}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="vehicles"
              name="Active Vehicles"
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

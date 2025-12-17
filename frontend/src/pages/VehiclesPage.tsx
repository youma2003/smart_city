import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { VehiclesTable } from '@/components/vehicules/VehiclesTable';
import { fetchVehicles } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import { KpiCard } from '@/components/dashboard/KpiCard';
import { Co2SavingsChart } from '@/components/dashboard/Co2SavingsChart';
import { Car, Fuel, Leaf, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function VehiclesPage() {
  const { data: vehiclesData, isLoading } = useQuery({
    queryKey: ['vehicles'],
    queryFn: fetchVehicles,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string | 'all'>('all');

  // Filter vehicles
  const filteredVehicles = vehiclesData?.filter((vehicle) => {
    const matchesSearch = vehicle.plaque.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || vehicle.type === selectedType;
    return matchesSearch && matchesType;
  });

  // Calculate statistics from real data
  const totalVehicles = vehiclesData?.length || 0;
  // Assuming 'active' if not specified in basic vehicle model, or verify schema.
  // The schema has 'type', 'plaque', 'energie_utilisee'. It doesn't seem to have a status field in the API return?
  // Checking api.ts: Vehicle interface has plaque, type, energie_utilisee, co2_sauve.
  // We'll assume all fetched vehicles are part of the fleet.
  const activeVehicles = totalVehicles;
  const totalCo2Saved = vehiclesData?.reduce((acc, v) => acc + (v.co2_sauve || 0), 0) || 0;
  const totalEnergy = vehiclesData?.reduce((acc, v) => acc + (v.energie_utilisee || 0), 0) || 0;
  const maintenanceCount = 0; // Not available in current API response

  if (isLoading) return <div className="p-8">Loading vehicles...</div>;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Autonomous Vehicles</h1>
          <p className="text-muted-foreground">
            Electric municipal vehicle fleet management
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Vehicles"
            value={totalVehicles}
            subtitle={`${activeVehicles} currently active`}
            icon={Car}
            variant="primary"
          />
          <KpiCard
            title="Avg Consumption"
            value={`${Math.round(totalEnergy / Math.max(totalVehicles, 1))} kWh`}
            subtitle="Per vehicle"
            icon={Fuel}
            variant="info"
          />
          <KpiCard
            title="Total Energy Used"
            value={`${totalEnergy.toFixed(1)} kWh`}
            subtitle="Today's consumption"
            icon={Fuel}
            variant="warning"
          />
          <KpiCard
            title="CO₂ Saved"
            value={`${totalCo2Saved.toFixed(1)} kg`}
            subtitle="Environmental impact"
            icon={Leaf}
            variant="success"
            trend={{ value: 15, positive: true }}
          />
        </div>

        {/* CO2 Savings Chart */}
        <Co2SavingsChart />

        {/* Vehicles Table */}
        <VehiclesTable
          data={filteredVehicles || []}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedType={selectedType === 'all' ? null : selectedType}
          onTypeChange={(value) => setSelectedType(value ?? 'all')}
        />
      </div>
    </DashboardLayout>
  );
}
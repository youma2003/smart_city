import { Vehicle } from '@/services/api';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Truck, Sparkles, Shield, Bus, Battery, Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';

const vehicleTypeConfig = {
  garbage_truck: { label: 'Garbage Truck', icon: Truck, color: 'text-warning' },
  street_sweeper: { label: 'Street Sweeper', icon: Sparkles, color: 'text-info' },
  patrol: { label: 'Patrol', icon: Shield, color: 'text-primary' },
  shuttle: { label: 'Shuttle', icon: Bus, color: 'text-success' },
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  charging: { label: 'Charging', variant: 'info' as const },
  maintenance: { label: 'Maintenance', variant: 'warning' as const },
};

export interface VehiclesTableProps {
  data?: Vehicle[];
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  selectedType?: string | null;
  onTypeChange?: (value: string | null) => void;
  vehiclesData?: Vehicle[];
  onVehiclesDataChange?: (value: Vehicle[]) => void;
  vehiclesControls?: React.ReactNode;
}

export function VehiclesTable({
  data = [],
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  vehiclesData,
  onVehiclesDataChange,
  vehiclesControls,
}: VehiclesTableProps) {

  const totalEnergy = data.reduce((a, v) => a + (v.energie_utilisee || 0), 0);
  const totalCo2 = data.reduce((a, v) => a + (v.co2_sauve || 0), 0);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">

      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Autonomous Municipal Vehicles
            </h3>
            <p className="text-sm text-muted-foreground">
              Electric vehicle fleet status and environmental impact
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4 text-info" />
              <span className="text-muted-foreground">
                Total Energy: <span className="font-semibold text-foreground">{totalEnergy.toFixed(1)} kWh</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-success" />
              <span className="text-muted-foreground">
                CO₂ Saved: <span className="font-semibold text-success">{totalCo2.toFixed(1)} kg</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-muted-foreground">Vehicle</TableHead>
            <TableHead className="text-muted-foreground">Plate Number</TableHead>
            <TableHead className="text-muted-foreground">Type</TableHead>
            <TableHead className="text-muted-foreground">Status</TableHead>
            <TableHead className="text-muted-foreground text-right">Energy Used</TableHead>
            <TableHead className="text-muted-foreground text-right">CO₂ Saved</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((vehicle) => {
            const typeConfig = vehicleTypeConfig[vehicle.type as keyof typeof vehicleTypeConfig] || vehicleTypeConfig.garbage_truck;
            // Status not in API, defaulting to active
            const status = statusConfig.active;
            const TypeIcon = typeConfig.icon;

            return (
              <TableRow
                key={vehicle.id}
                className="border-border hover:bg-secondary/50 transition-colors"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-lg bg-secondary flex items-center justify-center',
                      typeConfig.color
                    )}>
                      <TypeIcon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-sm text-muted-foreground">
                      {vehicle.id}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-mono font-medium">{vehicle.plaque}</span>
                </TableCell>
                <TableCell>
                  <span className={cn('font-medium', typeConfig.color)}>
                    {typeConfig.label}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="default"
                    className={cn(
                      'capitalize',
                      'bg-green-500/15 text-green-700 hover:bg-green-500/25 border-green-500/20'
                    )}
                  >
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Battery className="w-4 h-4 text-info" />
                    <span className="font-medium">{vehicle.energie_utilisee}</span>
                    <span className="text-muted-foreground text-xs">kWh</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Leaf className="w-4 h-4 text-success" />
                    <span className="font-semibold text-success">{vehicle.co2_sauve}</span>
                    <span className="text-muted-foreground text-xs">kg</span>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
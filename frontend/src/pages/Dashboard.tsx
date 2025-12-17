import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Cpu, Wind, Leaf, Car, MapPin, Users, Wrench, TrendingUp, AlertTriangle, Award } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const API_URL = 'http://localhost:5000';

export default function Dashboard() {
  const [hoveredZone, setHoveredZone] = useState<number | null>(null);
  const [hoveredCitizen, setHoveredCitizen] = useState<number | null>(null);

  // Fetch KPI data
  const { data: kpi, isLoading: loadingKPI } = useQuery({
    queryKey: ['kpi'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/kpi`);
      return res.json();
    }
  });

  // Fetch analytics data
  const { data: pollutedZones } = useQuery({
    queryKey: ['polluted-zones'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/polluted-zones`);
      return res.json();
    }
  });

  const { data: sensorAvailability } = useQuery({
    queryKey: ['sensor-availability'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/sensor-availability`);
      return res.json();
    }
  });

  const { data: topCitizens } = useQuery({
    queryKey: ['top-citizens'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/top-citizens`);
      return res.json();
    }
  });

  const { data: interventions, isLoading: loadingInterventions, isError: errorInterventions } = useQuery({
    queryKey: ['predictive-interventions'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/predictive-interventions`);
      return res.json();
    }
  });

  const { data: vehicleRoutes } = useQuery({
    queryKey: ['best-vehicle-routes'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/analytics/best-vehicle-routes`);
      return res.json();
    }
  });

  if (loadingKPI) return <div className="p-8">Loading dashboard...</div>;

  const interventionSummary = interventions?.summary;
  const interventionList = interventions?.interventions ?? [];
  const routeSummary = vehicleRoutes?.summary;
  const routeList = vehicleRoutes?.routes ?? [];
  const availabilityList = sensorAvailability ?? [];
  const interventionsUnavailable = errorInterventions || interventionList.length === 0;
  const totalCo2Saved = Number(kpi?.totalCo2Saved ?? 0);
  const uptimeRate = kpi?.totalSensors ? Math.round(((kpi.activeSensors ?? 0) / kpi.totalSensors) * 100) : 0;
  const fleetUtilization = kpi?.totalVehicles ? Math.round(((kpi.activeVehicles ?? 0) / kpi.totalVehicles) * 100) : 0;
  const lastSynced = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const highlightStats = [
    {
      icon: Cpu,
      label: 'Sensor Uptime',
      value: `${uptimeRate}%`,
      helper: `${kpi?.activeSensors ?? 0}/${kpi?.totalSensors ?? 0} active`,
      accent: 'from-sky-300/25 via-sky-400/0 to-transparent'
    },
    {
      icon: Wind,
      label: 'Avg AQI',
      value: `${kpi?.averageAqi ?? 0}`,
      helper: 'Citywide avg index',
      accent: 'from-teal-300/25 via-teal-400/0 to-transparent'
    },
    {
      icon: Leaf,
      label: 'CO₂ Saved',
      value: `${totalCo2Saved.toFixed(1)} kg`,
      helper: 'Fleet carbon reduction',
      accent: 'from-lime-300/25 via-lime-400/0 to-transparent'
    },
    {
      icon: Car,
      label: 'Fleet Ready',
      value: `${fleetUtilization}%`,
      helper: `${kpi?.activeVehicles ?? 0}/${kpi?.totalVehicles ?? 0} active`,
      accent: 'from-rose-300/25 via-rose-400/0 to-transparent'
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-slate-950 via-slate-950/90 to-slate-900/80 px-6 py-8 sm:px-8 sm:py-10 shadow-[0_30px_80px_-40px_rgba(56,189,248,0.35)] backdrop-blur-xl animate-fade-in transition-transform duration-300 hover:scale-105">
          <div className="absolute -top-32 -left-24 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(148,197,255,0.35),transparent_65%)] blur-3xl" />
          <div className="absolute -bottom-20 right-0 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(240,171,252,0.25),transparent_65%)] blur-3xl" />

          <div className="relative flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
            <div className="space-y-5 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-widest text-white/60">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live city intelligence
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold text-white">
                  Smart City Command Center – Sousse
                </h1>
                <p className="mt-2 text-sm sm:text-base text-white/60">
                  A pulse on mobility, environment, and citizen engagement – all in one atmospheric dashboard.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-white/60">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
                  <div className="h-2 w-2 rounded-full bg-emerald-300 animate-ping" />
                  Systems nominal
                </div>
                <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  Last synced • {lastSynced}
                </div>
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {highlightStats.map((stat) => (
                <div
                  key={stat.label}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/55 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_35px_70px_-45px_rgba(148,197,255,0.55)] hover:bg-slate-900/60"
                >
                  <div className={cn('absolute -top-16 right-0 h-36 w-24 opacity-60 blur-3xl bg-gradient-to-br', stat.accent)} />
                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/60">{stat.label}</p>
                      <p className="text-3xl font-semibold text-white">{stat.value}</p>
                      <span className="text-xs text-white/50">{stat.helper}</span>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-white">
                      <stat.icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Polluted Zones */}
          <Card className="group relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/55 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(248,113,113,0.35)] hover:bg-slate-900/60">
            <div className="pointer-events-none absolute -right-20 top-0 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_center,rgba(254,139,139,0.22),transparent_70%)] blur-3xl" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Most Polluted Zones</CardTitle>
              </div>
              <CardDescription>Current air quality by district (AQI)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pollutedZones?.slice(0, 6).map((zone: any, index: number) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 backdrop-blur ${
                      hoveredZone === index ? 'scale-[1.01] border-white/20 bg-white/10 shadow-[0_20px_45px_-30px_rgba(248,113,113,0.7)]' : 'hover:border-white/20 hover:bg-white/10'
                    }`}
                    onMouseEnter={() => setHoveredZone(index)}
                    onMouseLeave={() => setHoveredZone(null)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-semibold text-white">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{zone.zone}</p>
                        <p className="text-xs text-white/50">{zone.sensorCount} sensors</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-semibold text-white">{zone.avgPollution.toFixed(0)}</p>
                      <p className="text-xs text-white/50">AQI</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sensor Availability */}
          <Card className="relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/55 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(45,212,191,0.35)] hover:bg-slate-900/60">
            <div className="pointer-events-none absolute -left-24 top-0 h-52 w-52 rounded-full bg-[radial-gradient(circle_at_center,rgba(148,242,228,0.22),transparent_70%)] blur-3xl" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Sensor Availability</CardTitle>
              </div>
              <CardDescription>System health and operational status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {availabilityList.slice(0, 6).map((district: any, index: number) => {
                  const availability = typeof district.availabilityRate === 'number' ? district.availabilityRate : 0;
                  const statusColor = availability >= 80 ? 'bg-emerald-400' : availability >= 50 ? 'bg-amber-400' : 'bg-rose-400';

                  return (
                    <div key={district.district ?? index} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3 transition-all duration-300 backdrop-blur hover:border-white/20 hover:bg-white/10">
                      <div className="flex items-center gap-3">
                        <div className={`h-2.5 w-2.5 rounded-full ${statusColor} shadow-[0_0_12px_rgba(148,242,228,0.35)]`} />
                        <div>
                          <span className="font-medium text-sm text-white">{district.district || 'Unknown district'}</span>
                          <p className="text-xs text-white/50">
                            {district.activeSensors ?? 0}/{district.totalSensors ?? 0} active sensors
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-white">{availability.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Second Row - Analytics */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          {/* Top Citizens */}
          <Card className="relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/55 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(147,197,253,0.35)] hover:bg-slate-900/60">
            <div className="pointer-events-none absolute -right-24 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_center,rgba(147,197,253,0.22),transparent_70%)] blur-3xl" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Top Contributors</CardTitle>
              </div>
              <CardDescription>Most active community members</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topCitizens?.slice(0, 5).map((citizen: any, index: number) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 backdrop-blur ${
                      hoveredCitizen === index ? 'scale-[1.01] border-white/20 bg-white/10 shadow-[0_20px_45px_-30px_rgba(96,165,250,0.7)]' : 'hover:border-white/20 hover:bg-white/10'
                    }`}
                    onMouseEnter={() => setHoveredCitizen(index)}
                    onMouseLeave={() => setHoveredCitizen(null)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-semibold text-white">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{citizen.name}</p>
                        <p className="text-xs text-white/50">{citizen.reports} reports</p>
                      </div>
                    </div>
                    <Award className="h-5 w-5 text-amber-300" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Predictive Interventions */}
          <Card className="relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/55 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(253,186,116,0.35)] hover:bg-slate-900/60">
            <div className="pointer-events-none absolute -left-28 -bottom-10 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_center,rgba(253,186,116,0.22),transparent_70%)] blur-3xl" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Predictive Interventions</CardTitle>
              </div>
              <CardDescription>Recommended maintenance actions</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingInterventions ? (
                <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">Loading interventions...</div>
              ) : interventionsUnavailable ? (
                <div className="h-32 flex flex-col items-center justify-center text-center space-y-2 text-muted-foreground">
                  <p>No predictive interventions available for the current period.</p>
                  <p className="text-xs">Check back later or verify backend data.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {interventionSummary && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">Total</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{interventionSummary.totalInterventions}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">Cost</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{interventionSummary.totalCost?.toFixed(1)} TND</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">Duration</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{interventionSummary.totalDuration} min</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">CO₂ Impact</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{interventionSummary.totalCo2Impact?.toFixed(1)} kg</p>
                      </div>
                    </div>
                  )}
                  <div className="space-y-3">
                    {interventionList.slice(0, 5).map((intervention: any, index: number) => (
                      <div key={index} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 backdrop-blur hover:border-white/20 hover:bg-white/10">
                        <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-white/20 bg-orange-300/35 text-xs font-bold text-orange-100">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm capitalize text-white">{intervention.nature}</p>
                          <p className="text-xs text-white/50">{intervention.sensor?.location || 'Unknown location'}</p>
                          <p className="mt-1 text-xs text-orange-300">{intervention.technician}</p>
                        </div>
                        <div className="text-right text-xs text-white/60">
                          <p>{intervention.duration} min</p>
                          <p>{intervention.cost?.toFixed?.(1) ?? intervention.cost} TND</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Third Row - Vehicle Routes */}
        <div className="grid grid-cols-1 gap-6">
          <Card className="relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/55 backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(134,239,172,0.35)] hover:bg-slate-900/60">
            <div className="pointer-events-none absolute -right-32 top-6 h-60 w-60 rounded-full bg-[radial-gradient(circle_at_center,rgba(134,239,172,0.22),transparent_70%)] blur-3xl" />
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <CardTitle>Optimized Vehicle Routes</CardTitle>
              </div>
              <CardDescription>Best routes for fleet operations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {routeList.slice(0, 6).map((route: any, index: number) => (
                  <div key={index} className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 backdrop-blur hover:border-white/20 hover:bg-white/10">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{route.origin} → {route.destination}</p>
                        <p className="text-xs text-white/50">{route.vehicle?.plate}</p>
                      </div>
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                        {route.co2Saved?.toFixed(1)} kg CO₂
                      </span>
                    </div>
                    <div className="space-y-2 text-xs text-white/60">
                      <p>Duration: {route.duration} min</p>
                      <p>Vehicle: {route.vehicle?.type}</p>
                      <p>Energy Used: {route.vehicle?.energyUsed ?? 'N/A'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}

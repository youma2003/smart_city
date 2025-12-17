import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MapPin, Users, Wrench, Car, TrendingUp, AlertTriangle } from 'lucide-react';

const API_URL = 'http://localhost:5000';

export default function AnalyticsPage() {
    // Fetch all analytics data
    const { data: pollutedZones, isLoading: loadingZones } = useQuery({
        queryKey: ['polluted-zones'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/analytics/polluted-zones`);
            return res.json();
        }
    });

    const { data: sensorAvailability, isLoading: loadingAvailability } = useQuery({
        queryKey: ['sensor-availability'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/analytics/sensor-availability`);
            return res.json();
        }
    });

    const { data: topCitizens, isLoading: loadingCitizens } = useQuery({
        queryKey: ['top-citizens'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/analytics/top-citizens`);
            return res.json();
        }
    });

    const { data: interventions, isLoading: loadingInterventions } = useQuery({
        queryKey: ['predictive-interventions'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/analytics/predictive-interventions`);
            return res.json();
        }
    });

    const { data: vehicleRoutes, isLoading: loadingRoutes } = useQuery({
        queryKey: ['best-vehicle-routes'],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/analytics/best-vehicle-routes`);
            return res.json();
        }
    });

    const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    return (
        <DashboardLayout>
            <div className="space-y-6 animate-fade-in">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Analytics Dashboard</h1>
                    <p className="text-muted-foreground">
                        Business intelligence and insights for smart city management
                    </p>
                </div>

                {/* Question 1: Most Polluted Zones */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-destructive" />
                            <CardTitle>Most Polluted Zones (Last 24h)</CardTitle>
                        </div>
                        <CardDescription>
                            Air quality index by district - higher values indicate worse air quality
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingZones ? (
                            <div className="h-64 flex items-center justify-center">Loading...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={pollutedZones}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="zone" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="avgPollution" fill="#ef4444" name="Avg Pollution (AQI)" />
                                    <Bar dataKey="maxPollution" fill="#dc2626" name="Max Pollution (AQI)" />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Question 2: Sensor Availability */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-5 w-5 text-primary" />
                            <CardTitle>Sensor Availability by District</CardTitle>
                        </div>
                        <CardDescription>
                            Percentage of active sensors per district
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingAvailability ? (
                            <div className="h-64 flex items-center justify-center">Loading...</div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={sensorAvailability}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="district" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="availabilityRate" fill="#22c55e" name="Availability %" />
                                    </BarChart>
                                </ResponsiveContainer>
                                <div className="space-y-2">
                                    {sensorAvailability?.map((district: any, index: number) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                                            <div>
                                                <p className="font-semibold">{district.district}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {district.activeSensors}/{district.totalSensors} active
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-green-600">
                                                    {district.availabilityRate}%
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Question 3: Top Citizens */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-blue-600" />
                            <CardTitle>Most Engaged Citizens</CardTitle>
                        </div>
                        <CardDescription>
                            Citizens with highest carbon reduction engagement scores
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingCitizens ? (
                            <div className="h-64 flex items-center justify-center">Loading...</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {topCitizens?.slice(0, 9).map((citizen: any, index: number) => (
                                    <div key={citizen.id} className="p-4 bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-950 dark:to-green-950 rounded-lg border">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1">
                                                <p className="font-semibold text-lg">{citizen.name}</p>
                                                <p className="text-sm text-muted-foreground">{citizen.address}</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-bold text-green-600">{citizen.engagementScore}</div>
                                                <div className="text-xs text-muted-foreground">score</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Car className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm capitalize">{citizen.mobilityPreferences}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Question 4: Predictive Interventions */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Wrench className="h-5 w-5 text-orange-600" />
                            <CardTitle>Predictive Interventions (This Month)</CardTitle>
                        </div>
                        <CardDescription>
                            Maintenance interventions and their economic impact
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingInterventions ? (
                            <div className="h-64 flex items-center justify-center">Loading...</div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total Interventions</p>
                                        <p className="text-3xl font-bold text-blue-600">{interventions?.summary.totalInterventions}</p>
                                    </div>
                                    <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total Cost</p>
                                        <p className="text-3xl font-bold text-green-600">{interventions?.summary.totalCost.toFixed(2)} TND</p>
                                    </div>
                                    <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total Duration</p>
                                        <p className="text-3xl font-bold text-orange-600">{interventions?.summary.totalDuration} min</p>
                                    </div>
                                    <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">CO₂ Impact</p>
                                        <p className="text-3xl font-bold text-purple-600">{interventions?.summary.totalCo2Impact.toFixed(2)} kg</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {interventions?.interventions.map((intervention: any) => (
                                        <div key={intervention.id} className="p-4 bg-secondary rounded-lg">
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <p className="font-semibold capitalize">{intervention.nature} - {intervention.sensor.type}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {intervention.sensor.location} • {intervention.technician}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold">{intervention.cost.toFixed(2)} TND</p>
                                                    <p className="text-sm text-muted-foreground">{intervention.duration} min</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Question 5: Best Vehicle Routes */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-green-600" />
                            <CardTitle>Best Vehicle Routes (CO₂ Reduction)</CardTitle>
                        </div>
                        <CardDescription>
                            Autonomous vehicle routes with highest carbon savings
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingRoutes ? (
                            <div className="h-64 flex items-center justify-center">Loading...</div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total Routes</p>
                                        <p className="text-3xl font-bold text-green-600">{vehicleRoutes?.summary.totalRoutes}</p>
                                    </div>
                                    <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total CO₂ Saved</p>
                                        <p className="text-3xl font-bold text-blue-600">{vehicleRoutes?.summary.totalCo2Saved.toFixed(1)} kg</p>
                                    </div>
                                    <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Avg CO₂ Saved</p>
                                        <p className="text-3xl font-bold text-purple-600">{vehicleRoutes?.summary.avgCo2Saved.toFixed(1)} kg</p>
                                    </div>
                                    <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                                        <p className="text-sm text-muted-foreground">Total Duration</p>
                                        <p className="text-3xl font-bold text-orange-600">{vehicleRoutes?.summary.totalDuration} min</p>
                                    </div>
                                </div>

                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={vehicleRoutes?.routes.slice(0, 10)}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="origin" angle={-45} textAnchor="end" height={100} />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="co2Saved" fill="#22c55e" name="CO₂ Saved (kg)" />
                                    </BarChart>
                                </ResponsiveContainer>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {vehicleRoutes?.routes.slice(0, 6).map((route: any) => (
                                        <div key={route.id} className="p-4 bg-secondary rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex-1">
                                                    <p className="font-semibold">{route.origin} → {route.destination}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {route.vehicle.plate} • {route.vehicle.type}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xl font-bold text-green-600">{route.co2Saved.toFixed(1)} kg</p>
                                                    <p className="text-sm text-muted-foreground">{route.duration} min</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

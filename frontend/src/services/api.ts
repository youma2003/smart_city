export const API_URL = 'http://localhost:5000';

export interface Sensor {
    id: number;
    uuid: string;
    type: string;
    localisation: string;
    statut: string;
    date_installation?: string;
    value?: number;
    latitude?: number;
    longitude?: number;
}

export interface Vehicle {
    id: number;
    plaque: string;
    type: string;
    energie_utilisee: number;
    co2_sauve: number;
}

export interface KPI {
    totalSensors: number;
    activeSensors: number;
    maintenanceSensors: number;
    offlineSensors: number;
    averageAqi: number;
    totalVehicles: number;
    activeVehicles: number;
    totalCo2Saved: number;
}

export async function fetchSensors(): Promise<Sensor[]> {
    console.log('Fetching sensors from:', `${API_URL}/capteurs/`);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
        const res = await fetch(`${API_URL}/capteurs/`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res.json();
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('Request timeout - backend not responding');
        }
        throw new Error(`Failed to fetch sensors: ${error.message}`);
    }
}

export async function fetchVehicles(): Promise<Vehicle[]> {
    console.log('Fetching vehicles from:', `${API_URL}/vehicules/`);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const res = await fetch(`${API_URL}/vehicules/`, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res.json();
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('Request timeout - backend not responding');
        }
        throw new Error(`Failed to fetch vehicles: ${error.message}`);
    }
}

export async function fetchKPI(): Promise<KPI> {
    console.log('Fetching KPI from:', `${API_URL}/kpi`);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const res = await fetch(`${API_URL}/kpi`, { signal: controller.signal });
        clearTimeout(timeoutId);
        console.log('KPI response status:', res.status);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        const data = await res.json();
        console.log('KPI data received:', data);
        return data;
    } catch (error: any) {
        clearTimeout(timeoutId);
        console.error('KPI fetch error:', error);
        if (error.name === 'AbortError') {
            throw new Error('Request timeout - backend not responding');
        }
        throw new Error(`Failed to fetch KPI: ${error.message}`);
    }
}


export interface SensorData {
  time: string;
  temperature: number;
  humidity: number;
  co2: number;
  light: number;
  soilMoisture: number;
}

export interface DeviceStatus {
  id: string;
  name: string;
  type: 'fan' | 'heater' | 'irrigation' | 'light' | 'shutter';
  isOn: boolean;
  autoMode: boolean;
}

export interface MarketPrice {
  id: string;
  vegetable: string;
  province: 'Shandong' | 'Henan' | 'Shaanxi';
  price: number;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

export interface WeatherInfo {
  province: string;
  city: string;
  county: string;
  condition: string;
  temp: number;
  humidity: number;
  wind: string;
}

export interface Greenhouse {
  id: string;
  name: string;
  province: string;
  county: string;
  crop: string;
}

export enum Tab {
  DASHBOARD = 'DASHBOARD',
  MONITOR = 'MONITOR',
  CONTROLS = 'CONTROLS',
  MARKET = 'MARKET',
  ASSISTANT = 'ASSISTANT'
}

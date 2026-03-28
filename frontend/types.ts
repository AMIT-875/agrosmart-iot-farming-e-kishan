
export enum UserRole {
  ADMIN = 'ADMIN',
  FARMER = 'FARMER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location?: string;
}

export interface SensorData {
  id: string;
  farmerId: string;
  soilMoisture: number;
  temperature: number;
  humidity: number;
  lastUpdated: string;
  status: 'online' | 'offline';
}

export interface Crop {
  id: string;
  name: string;
  type: 'fruit' | 'vegetable' | 'flower';
  image: string;
  season: string;
  tips: string[];
  yieldEstimate: string;
  growthTimeline: string;
}

export interface Disease {
  id: string;
  name: string;
  category: 'Fungus' | 'Bacteria' | 'Virus' | 'Insect';
  symptoms: string[];
  treatment: string[];
  medicine: string[];
  image: string;
  expertName: string;
  expertImage: string;
  prevention: string;
  affectedRegions: string[];
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'weather' | 'disease' | 'info';
  timestamp: string;
}

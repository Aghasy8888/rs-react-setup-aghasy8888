import type { Status } from './status';
import type { Units } from './utils';
import type { WeatherReading } from './weather';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherReading;
  status: Status;
  error?: string;
}

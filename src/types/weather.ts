export interface WeatherReading {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface WeatherReport {
  name: string;
  latitude: number;
  longitude: number;
  weather: WeatherReading;
}

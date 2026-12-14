import { UNITS } from '../constants';
import type { Units } from '../types';

const { imperial } = UNITS;

export const formatTemperature = (tempC: number, units: Units): string => {
  if (units === imperial) {
    const fahrenheit = (tempC * 9) / 5 + 32;
    return `${fahrenheit.toFixed(1)}°F`;
  }

  return `${tempC.toFixed(1)}°C`;
};

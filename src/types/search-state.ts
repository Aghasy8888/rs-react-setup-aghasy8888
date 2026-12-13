import type { STATUS } from '../constants';
import type { WeatherReport } from './weather';

export type SearchState =
  | { status: (typeof STATUS)['idle'] }
  | { status: (typeof STATUS)['loading'] }
  | { status: (typeof STATUS)['success']; weather: WeatherReport }
  | { status: (typeof STATUS)['error']; message: string };

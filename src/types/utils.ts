import type { UNITS } from '../constants';

export type Units = (typeof UNITS)[keyof typeof UNITS];

export interface SubmittedQuery {
  city: string;
  units: Units;
  requestId: number;
}

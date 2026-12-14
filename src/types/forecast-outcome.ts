import type { FORECAST_OUTCOME } from '../constants';

export type ForecastOutcome = (typeof FORECAST_OUTCOME)[keyof typeof FORECAST_OUTCOME];

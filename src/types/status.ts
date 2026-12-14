import type { STATUS } from '../constants';

export type Status = (typeof STATUS)[keyof typeof STATUS];

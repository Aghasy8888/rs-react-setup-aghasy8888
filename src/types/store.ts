import type { rootReducer, setupStore } from '../store';

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = ReturnType<typeof setupStore>['dispatch'];

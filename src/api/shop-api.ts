import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { isProductList } from '../helpers';
import type { Product } from '../types';

export const shopApi = createApi({
  reducerPath: 'shopApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://fakestoreapi.com/', timeout: 10_000 }),
  endpoints: (build) => ({
    getProducts: build.query<readonly Product[], void>({
      query: () => ({
        url: 'products',
        validateStatus: ({ ok }, body) => ok && isProductList(body),
      }),
      keepUnusedDataFor: 5 * 60,
    }),
  }),
});

export const { useGetProductsQuery } = shopApi;
export const { useQuerySubscription: useProductsRequest } = shopApi.endpoints.getProducts;

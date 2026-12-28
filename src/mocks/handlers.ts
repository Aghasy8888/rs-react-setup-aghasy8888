import { http, HttpResponse } from 'msw';
import { bag, shirt } from './products.ts';

export const productsUrl = 'https://fakestoreapi.com/products';

export const handlers = [http.get(productsUrl, () => HttpResponse.json([bag, shirt]))];

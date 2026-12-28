import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const readStatus = (error: FetchBaseQueryError | SerializedError) => {
  if (!('status' in error)) {
    return null;
  }

  return error.status === 'PARSING_ERROR' ? error.originalStatus : error.status;
};

export const productsErrorMessage = (error: FetchBaseQueryError | SerializedError): string => {
  switch (readStatus(error)) {
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 'FETCH_ERROR':
      return "Couldn't reach the server.";
    case 'TIMEOUT_ERROR':
      return 'The request took too long.';
    default:
      return 'Could not load the products.';
  }
};

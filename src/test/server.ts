import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const geocodeUrl = 'https://geocoding-api.open-meteo.com/v1/search';
export const forecastUrl = 'https://api.open-meteo.com/v1/forecast';

const yerevan = {
  name: 'Yerevan',
  latitude: 40.18,
  longitude: 44.51,
};

export const server = setupServer(
  http.get(geocodeUrl, ({ request }) => {
    const city = new URL(request.url).searchParams.get('name');
    if (city !== yerevan.name) {
      return HttpResponse.json({});
    }

    return HttpResponse.json({ results: [yerevan] });
  }),
  http.get(forecastUrl, () =>
    HttpResponse.json({
      current: {
        temperature_2m: 2.5,
        weather_code: 2,
      },
    }),
  ),
);

import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { App } from './App';
import { UNITS } from './constants';
import { forecastUrl, server } from './test/server';
import type { Units } from './types';

const { imperial } = UNITS;

const searchFor = async (user: UserEvent, city: string, units?: Units) => {
  await user.type(screen.getByRole('textbox', { name: 'City' }), city);
  if (units !== undefined) {
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), units);
  }
  await user.click(screen.getByRole('button', { name: 'Search' }));
};

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe('search', () => {
  it('shows the geocoded name and Celsius for a metric search', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan');

    expect(await screen.findByText('Yerevan')).toBeInTheDocument();
    expect(await screen.findByText('2.5°C')).toBeInTheDocument();
  });

  it('shows the converted Fahrenheit text for an imperial search', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan', imperial);

    expect(await screen.findByText('Yerevan')).toBeInTheDocument();
    expect(await screen.findByText('36.5°F')).toBeInTheDocument();
  });

  it('shows City not found for an unknown city and no temperature', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    try {
      await searchFor(user, 'Nowhere');

      expect(await screen.findByText('City not found.')).toBeInTheDocument();
      expect(screen.queryByText(/°[CF]/u)).not.toBeInTheDocument();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });
});

describe('saved locations', () => {
  it('shows Yerevan and 2.5°C on the card and in the list', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan');
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getAllByText('Yerevan')).toHaveLength(2);
    expect(screen.getAllByText('2.5°C')).toHaveLength(2);
  });

  it('says Already saved and keeps one list item when Save is clicked again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan');
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Already saved.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('shows the saved list again after a new render', async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await searchFor(user, 'Yerevan');
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    view.unmount();
    render(<App />);

    const row = await screen.findByRole('listitem');
    expect(row).toHaveTextContent('Yerevan');
    expect(row).toHaveTextContent('2.5°C');
    expect(screen.getByText('No search yet.')).toBeInTheDocument();
  });
});

describe('refetch', () => {
  it('shows Loading… while Refetch is disabled, then the new temperature', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan');
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    server.use(
      http.get(forecastUrl, async () => {
        await delay(100);

        return HttpResponse.json({
          current: {
            temperature_2m: 10,
            weather_code: 2,
          },
        });
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Refetch' }));

    const row = screen.getByRole('listitem');
    expect(within(row).getByText('Loading…')).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Refetch' })).toBeDisabled();
    expect(await within(row).findByText('10.0°C')).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Refetch' })).toBeEnabled();
    expect(within(row).queryByText('Loading…')).not.toBeInTheDocument();
  });
});

describe('remove', () => {
  it('removes the saved row', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchFor(user, 'Yerevan');
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});

describe('error boundary', () => {
  it('replaces the card and the list, then Try again shows the search', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    try {
      await user.click(screen.getByRole('button', { name: 'Test error' }));

      expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
      expect(screen.queryByText('No search yet.')).not.toBeInTheDocument();
      expect(screen.queryByText('No saved locations yet.')).not.toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: 'City' })).toBeInTheDocument();
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }

    await searchFor(user, 'Yerevan');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Yerevan')).toBeInTheDocument();
    expect(await screen.findByText('2.5°C')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Test error' })).toBeInTheDocument();
  });
});

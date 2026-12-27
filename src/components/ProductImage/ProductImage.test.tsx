import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { bag, shirt } from '../../mocks';
import ProductImage from './ProductImage.tsx';

const getImage = (decode: () => Promise<void> = () => Promise.resolve()) => {
  const image = screen.getByRole<HTMLImageElement>('presentation');
  image.decode = decode;

  return image;
};

describe('loading an image', () => {
  it('is skipped by a screen reader, because the title is next to it', () => {
    render(<ProductImage src={bag.image} />);

    expect(getImage()).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('stays hidden until it has loaded and is ready to paint', async () => {
    render(<ProductImage src={bag.image} />);
    const image = getImage();

    expect(image).toHaveAttribute('src', bag.image);
    expect(image).not.toBeVisible();
    fireEvent.load(image);
    expect(image).not.toBeVisible();

    await waitFor(() => {
      expect(image).toBeVisible();
    });
    expect(screen.queryByText('No image')).not.toBeInTheDocument();
  });

  it('is shown after the load even when decode() fails', async () => {
    render(<ProductImage src={bag.image} />);
    const image = getImage(() => Promise.reject(new Error('decode failed')));
    fireEvent.load(image);

    await waitFor(() => {
      expect(image).toBeVisible();
    });
  });

  it('is replaced by "No image" when the file fails', () => {
    render(<ProductImage src={bag.image} />);
    const image = getImage();
    fireEvent.error(image);

    expect(screen.getByText('No image')).toBeVisible();
    expect(screen.getByText('No image')).toHaveAttribute('aria-hidden', 'true');
    expect(image).not.toBeInTheDocument();
  });
});

describe('changing the image address', () => {
  it('hides the new image until it has loaded too', async () => {
    const { rerender } = render(<ProductImage src={bag.image} />);
    const image = getImage();
    fireEvent.load(image);
    await waitFor(() => {
      expect(image).toBeVisible();
    });
    rerender(<ProductImage src={shirt.image} />);

    expect(getImage()).toHaveAttribute('src', shirt.image);
    expect(getImage()).not.toBeVisible();
  });

  it('keeps the new image hidden when the old one finishes late', async () => {
    const { rerender } = render(<ProductImage src={bag.image} />);
    fireEvent.load(getImage());
    rerender(<ProductImage src={shirt.image} />);
    await act(() => Promise.resolve());

    expect(getImage()).not.toBeVisible();
  });

  it('tries the new image after the old one failed', () => {
    const { rerender } = render(<ProductImage src={bag.image} />);
    fireEvent.error(getImage());
    rerender(<ProductImage src={shirt.image} />);

    expect(getImage()).toHaveAttribute('src', shirt.image);
    expect(screen.queryByText('No image')).not.toBeInTheDocument();
  });
});

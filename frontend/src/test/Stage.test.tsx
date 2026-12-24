import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ImageStage } from '../canvas/Stage';

vi.mock('react-konva', () => ({
  Stage: ({ children }: { children?: ReactNode }) => (
    <div data-testid="konva-stage">{children}</div>
  ),
  Layer: ({ children }: { children?: ReactNode }) => (
    <div data-testid="konva-layer">{children}</div>
  ),
  Image: () => <div data-testid="konva-image" />,
}));

describe('ImageStage', () => {
  it('renders Fit and 100% controls with zoom readout', () => {
    render(
      <ImageStage
        image={null}
        imageSize={{ width: 6000, height: 4000 }}
        viewport={{ scale: 0.25, offsetX: 0, offsetY: 0 }}
      />,
    );

    expect(screen.getByTestId('zoom-readout')).toHaveTextContent('25%');
    expect(screen.getByRole('button', { name: 'Fit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '100%' })).toBeInTheDocument();
  });

  it('calls onViewportChange when clicking Fit and 100%', () => {
    const onViewportChange = vi.fn();
    render(
      <ImageStage
        image={null}
        imageSize={{ width: 1000, height: 500 }}
        viewport={{ scale: 0.5, offsetX: 10, offsetY: 20 }}
        onViewportChange={onViewportChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '100%' }));
    expect(onViewportChange).toHaveBeenCalledTimes(1);
    expect(onViewportChange.mock.calls[0][0].scale).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Fit' }));
    expect(onViewportChange).toHaveBeenCalledTimes(2);
  });

  it('clamps 100% scale to provided limits', () => {
    const onViewportChange = vi.fn();
    render(
      <ImageStage
        image={null}
        imageSize={{ width: 200, height: 100 }}
        limits={{ minScale: 2, maxScale: 10 }}
        viewport={{ scale: 4, offsetX: 0, offsetY: 0 }}
        onViewportChange={onViewportChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '100%' }));
    expect(onViewportChange).toHaveBeenCalledTimes(1);
    expect(onViewportChange.mock.calls[0][0].scale).toBe(2);
  });
});

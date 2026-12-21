import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button, DevUiPage, IconButton, Input, Modal, Select, Toast, Tooltip } from './index';

describe('UI primitives', () => {
  it('renders Button and handles click', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders IconButton with accessible label and pressed state', () => {
    render(
      <IconButton label="Box tool" active>
        B
      </IconButton>,
    );
    const btn = screen.getByRole('button', { name: 'Box tool' });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders Input with label and error', () => {
    render(<Input label="Username" error="Required" />);
    const input = screen.getByLabelText('Username');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('renders Select with options', () => {
    render(
      <Select
        label="Shape"
        options={[
          { value: 'box', label: 'Box' },
          { value: 'poly', label: 'Polygon' },
        ]}
      />,
    );
    const select = screen.getByLabelText('Shape') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'poly' } });
    expect(select.value).toBe('poly');
  });

  it('opens and closes Modal on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Test Modal" onClose={onClose}>
        Body
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Test Modal' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders Toast and calls onDismiss', () => {
    const onDismiss = vi.fn();
    render(<Toast message="Saved" tone="success" onDismiss={onDismiss} />);
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('shows Tooltip on focus and hides on blur', () => {
    render(
      <Tooltip content="Zoom in">
        <button type="button">+</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: '+' });
    fireEvent.focus(trigger);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Zoom in');
    fireEvent.blur(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('renders DevUiPage with all primitives', () => {
    render(<DevUiPage />);
    expect(screen.getByRole('heading', { name: 'UI Primitives (/dev/ui)' })).toBeInTheDocument();
  });
});

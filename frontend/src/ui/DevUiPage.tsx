import { useState } from 'react';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Input } from './Input';
import { Modal } from './Modal';
import { Select } from './Select';
import { Toast } from './Toast';
import { Tooltip } from './Tooltip';

export function DevUiPage() {
  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('box');
  const [modalOpen, setModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(true);

  return (
    <main style={{ padding: 'var(--space-6)', maxWidth: '720px', margin: '0 auto' }}>
      <h1 style={{ marginTop: 0, fontSize: 'var(--text-xl)' }}>UI Primitives (/dev/ui)</h1>

      <section style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost">Ghost</Button>
        <Button disabled>Disabled</Button>
      </section>

      <section style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
        <Tooltip content="Select tool (V)">
          <IconButton label="Select tool" active>
            V
          </IconButton>
        </Tooltip>
        <Tooltip content="Box tool (B)">
          <IconButton label="Box tool">B</IconButton>
        </Tooltip>
      </section>

      <section style={{ display: 'grid', gap: 'var(--space-4)', maxWidth: '320px', marginBottom: 'var(--space-6)' }}>
        <Input
          label="Label name"
          placeholder="e.g. pedestrian"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <Input label="With error" defaultValue="bad value" error="Invalid label name" />
        <Select
          label="Annotation shape"
          value={selectValue}
          onChange={(e) => setSelectValue(e.target.value)}
          options={[
            { value: 'box', label: 'Bounding Box' },
            { value: 'polygon', label: 'Polygon' },
          ]}
        />
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          Open Modal
        </Button>
        {showToast && (
          <Toast
            tone="success"
            message="Annotations saved"
            onDismiss={() => setShowToast(false)}
          />
        )}
      </section>

      <Modal open={modalOpen} title="Confirm Action" onClose={() => setModalOpen(false)}>
        <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to proceed?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
          <Button onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>
            Confirm
          </Button>
        </div>
      </Modal>
    </main>
  );
}

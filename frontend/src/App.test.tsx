import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders the portal shell', async () => {
    render(<App />);
    expect(await screen.findByText('AcmeAI Portal')).toBeInTheDocument();
  });
});

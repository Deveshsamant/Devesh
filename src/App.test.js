import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the loading screen on startup', () => {
  render(<App />);
  expect(screen.getByText(/Booting Portfolio\.exe/i)).toBeInTheDocument();
});

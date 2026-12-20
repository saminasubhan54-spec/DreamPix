import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import App from './App';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('renders without crashing', () => {
  vi.stubEnv('VITE_STATIC_MODE', 'true');
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor() {}
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
  );
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response('[]', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )
  );

  const { baseElement } = render(<App />);
  expect(baseElement).toBeDefined();
}, 15000);

// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { RouteErrorBoundary } from './RouteErrorBoundary';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('provides a focused reload fallback when a page chunk fails', () => {
  const loggedError = vi.spyOn(console, 'error').mockImplementation(() => {});
  function FailedPage(): never { throw new Error('Failed to fetch dynamically imported module'); }
  render(<RouteErrorBoundary><FailedPage /></RouteErrorBoundary>);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('The archive could not load.');
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeDefined();
  expect(document.activeElement).toBe(screen.getByRole('main'));
  expect(document.title).toBe('Archive unavailable | Touge Spirit');
  expect(loggedError).toHaveBeenCalled();
});

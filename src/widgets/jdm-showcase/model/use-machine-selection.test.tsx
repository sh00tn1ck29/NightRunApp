// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { useMachineSelection } from './use-machine-selection';

afterEach(cleanup);
function Showcase() {
  const { selectedMachine, getMachineLocation } = useMachineSelection();
  const location = useLocation();
  const navigate = useNavigate();
  return <>
    <output data-testid="selected">{selectedMachine.id}</output>
    <output data-testid="url">{location.pathname}{location.search}{location.hash}</output>
    <button type="button" onClick={() => navigate(getMachineLocation('r34'))}>Select R34</button>
    <button type="button" onClick={() => navigate(-1)}>Back</button>
  </>;
}
function open(url: string) { render(<MemoryRouter initialEntries={[url]}><Showcase /></MemoryRouter>); }

it('uses AE86 by default without rewriting unrelated query parameters', () => {
  open('/?campaign=demo#legends');
  expect(screen.getByTestId('selected').textContent).toBe('ae86');
  expect(screen.getByTestId('url').textContent).toBe('/?campaign=demo#legends');
});
it.each(['rx7', 'nsx', 'ek9'])('restores a valid %s selection from the URL', id => {
  open(`/?car=${id}`);
  expect(screen.getByTestId('selected').textContent).toBe(id);
});
it.each(['invalid', ''])('normalizes invalid car=%s without losing hash or other parameters', async id => {
  open(`/?car=${id}&campaign=demo#legends`);
  await waitFor(() => expect(screen.getByTestId('url').textContent).toBe('/?car=ae86&campaign=demo#legends'));
});
it('removes duplicate car values while preserving the first valid choice', async () => {
  open('/?car=rx7&car=nsx#legends');
  await waitFor(() => expect(screen.getByTestId('url').textContent).toBe('/?car=rx7#legends'));
});
it('preserves query parameters and hash across selections and browser history', () => {
  open('/?car=rx7&campaign=demo#legends');
  fireEvent.click(screen.getByRole('button', { name: 'Select R34' }));
  expect(screen.getByTestId('url').textContent).toBe('/?car=r34&campaign=demo#legends');
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByTestId('selected').textContent).toBe('rx7');
});

// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { machines } from '@/entities/machine';
import { useMachineFilter } from './use-machine-filter';

afterEach(cleanup);

it('shows all machines initially and filters by brand', () => {
  const { result } = renderHook(useMachineFilter);
  expect(result.current.filteredMachines).toHaveLength(6);
  act(() => result.current.setSelectedBrand('Toyota'));
  expect(result.current.filteredMachines.map(machine => machine.id)).toEqual(['ae86', 'a80']);
});

it.each([' RX - 7 ', 'mazda fd3s', 'FD3S', machines[1].japanese])('finds RX-7 by %s', query => {
  const { result } = renderHook(useMachineFilter);
  act(() => result.current.setSearchQuery(query));
  expect(result.current.filteredMachines.map(machine => machine.id)).toEqual(['rx7']);
});

it('combines brand and search and can reset an empty result', () => {
  const { result } = renderHook(useMachineFilter);
  act(() => { result.current.setSelectedBrand('Honda'); result.current.setSearchQuery('supra'); });
  expect(result.current.filteredMachines).toEqual([]);
  act(() => result.current.resetFilters());
  expect(result.current.selectedBrand).toBe('All');
  expect(result.current.searchQuery).toBe('');
  expect(result.current.filteredMachines).toHaveLength(6);
});

it('treats whitespace and punctuation-only searches as empty input', () => {
  const { result } = renderHook(useMachineFilter);
  act(() => result.current.setSearchQuery('  -- ! '));
  expect(result.current.filteredMachines).toHaveLength(6);
});

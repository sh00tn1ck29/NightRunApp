import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { defaultMachineId, machines, type MachineId } from '@/entities/machine';

export function useMachineSelection() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const requestedId = searchParams.get('car');
  const selectedMachine = machines.find((machine) => machine.id === requestedId)
    ?? machines.find((machine) => machine.id === defaultMachineId)!;
  const invalidSelection = requestedId !== null
    && (requestedId !== selectedMachine.id || searchParams.getAll('car').length > 1);

  useEffect(() => {
    if (!invalidSelection) return;

    const next = new URLSearchParams(searchParams);
    next.set('car', selectedMachine.id);
    navigate({ pathname: location.pathname, search: `?${next.toString()}`, hash: location.hash },
      { replace: true, preventScrollReset: true });
  }, [invalidSelection, searchParams, selectedMachine.id, navigate, location.pathname, location.hash]);

  const getMachineLocation = (id: MachineId) => {
    const next = new URLSearchParams(searchParams);
    next.set('car', id);
    return {
      pathname: location.pathname,
      search: `?${next.toString()}`,
      hash: location.hash,
    };
  };

  return { selectedMachine, getMachineLocation };
}

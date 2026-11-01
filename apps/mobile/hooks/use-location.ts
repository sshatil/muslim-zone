import { useLocationContext } from '@/context/LocationContext';

export const useLocation = () => {
  const {
    activeLocation,
    isLoading,
    isFetching,
    error,
    mode,
    isManual,
    manualLocation,
    autoLocation,
    automaticFallbackUsed,
    setMode,
    selectManualLocation,
    clearManualLocation,
    refetchAutoLocation,
  } = useLocationContext();

  return {
    data: activeLocation,
    isLoading,
    isFetching,
    error,
    mode,
    isManual,
    manualLocation,
    autoLocation,
    automaticFallbackUsed,
    setMode,
    selectManualLocation,
    clearManualLocation,
    refetch: refetchAutoLocation,
  };
};

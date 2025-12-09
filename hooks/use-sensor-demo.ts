import { useMemo } from "react";
import { MOCK_SENSORS, MOCK_AOIS } from "@/lib/mock-data/sensors";

export function useSensorDemo() {
  return useMemo(() => {
    return {
      sensors: MOCK_SENSORS,
      aois: MOCK_AOIS,
    };
  }, []);
}


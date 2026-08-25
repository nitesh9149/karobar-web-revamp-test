import { UnderMaintenance, useMaintenanceStatus } from "./under-maintenance";

/**
 * Blocks the whole app when the Firebase remote config flags the region as
 * being under maintenance. The other way into the maintenance screen is a 5xx
 * from the API, which is handled by the error boundary instead.
 *
 * Children keep rendering while the config is still loading, so a slow or
 * failing /api/firebase call never holds the app hostage.
 */
function MaintenanceGate({ children }) {
  const { isUnderMaintenance } = useMaintenanceStatus();

  if (isUnderMaintenance) return <UnderMaintenance />;

  return children;
}

export { MaintenanceGate };

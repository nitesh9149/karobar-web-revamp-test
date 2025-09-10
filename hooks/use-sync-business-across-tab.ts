import { useEffect } from "react";
import { TRIGGER_RELOAD_KEY } from "@/data/constants";

/*
 In order for following hook to work as expected, we need to set/remove TRIGGER_RELOAD_KEY from localstorage.
 Setting/Removing Part is already done in switchBusiness function defined within business store
*/
export function useSyncBusinessAcrossTab() {
  useEffect(() => {
    function reloadOnTrigger(event: StorageEvent) {
      if (event.key === TRIGGER_RELOAD_KEY) {
        window.location.href = "/";
      }
    }
    window.addEventListener("storage", reloadOnTrigger);
    return () => window.removeEventListener("storage", reloadOnTrigger);
  }, []);
}

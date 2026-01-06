import mixpanel from "@/lib/mixpanel";
import { useHotkeys as useBaseHotKeys } from "react-hotkeys-hook";

function useHotKeys(
  keys,
  callback,
  { checkDialogInDOM = false, preventDefault = false, ...options } = {},
) {
  return useBaseHotKeys(
    keys,
    (...args) => {
      const radixDialogExist = Boolean(
        document.querySelector("div[role=dialog]"),
      );
      const fsDialogExist = Boolean(
        document.querySelector(".fslightbox-container"),
      );

      const dialogExist = radixDialogExist || fsDialogExist;

      if (checkDialogInDOM && dialogExist) return;

      callback(...args);
      mixpanel.trackShortCutAction(keys);
    },
    { preventDefault, ...options }, // Pass preventDefault through
  );
}

export { useHotKeys };

import { useDebounce as _useDebounce } from "@uidotdev/usehooks";

function useDebounce(value, delay = 200) {
  return _useDebounce(value, delay);
}

export { useDebounce };

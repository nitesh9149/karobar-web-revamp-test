export function useDecimalPlaceFormatter() {
  return (value: number | string) => {
    return Number((+value).toFixed(2));
  };
}

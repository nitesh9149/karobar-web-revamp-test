export function useDecimalPlaceFormatter() {
  return (number: number) => {
    return Number(number.toFixed(2));
  };
}

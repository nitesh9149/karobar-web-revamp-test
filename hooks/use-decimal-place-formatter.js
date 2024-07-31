export function useDecimalPlaceFormatter() {
  return (number) => {
    return Number(number.toFixed(2));
  };
}

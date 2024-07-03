export function useDecimalPlaceFormatter() {
  return (number) => {
    return number.toFixed(2);
  };
}

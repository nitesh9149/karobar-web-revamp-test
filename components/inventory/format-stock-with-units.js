export const formatStockWithUnits = ({
  stock,
  primaryUnit,
  secondaryUnit,
  conversionRate,
}) => {
  if (!primaryUnit) return stock;
  //if stock is not in decimal places, no need to convert
  if (!secondaryUnit || Number.isInteger(stock))
    return `${stock} ${primaryUnit}`;

  const primaryStock = Math.floor(stock);
  const secondaryStock = stock - primaryStock;

  const convertedSecondaryStock =
    Number(secondaryStock) * Number(conversionRate);
  const formattedStock = `${primaryStock} ${primaryUnit} ${parseFloat(
    convertedSecondaryStock.toFixed(3)
  )} ${secondaryUnit}`;

  return formattedStock;
};

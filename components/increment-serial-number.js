function IncrementSerialNumber(prevSerialNumber, type) {
  if (!prevSerialNumber) return "";
  if (!prevSerialNumber?.[type]) return "";
  const serialNumber = prevSerialNumber?.[type]?.split("/");
  if (!serialNumber) return "";
  // If there is only one part, meaning no "/", just increment the number
  if (serialNumber.length === 1) {
    const number = parseInt(serialNumber[0]);
    return (number + 1).toString();
  }

  // If there is a "/", increment the number after the "/"
  const number = parseInt(serialNumber[1]);
  serialNumber[1] = (number + 1).toString();

  // Join the parts back together with "/"
  return serialNumber.join("/");
}
export { IncrementSerialNumber };

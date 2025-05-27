export function getTransferBalanceMssg(
  senderAccountName: string,
  recieverAccountName: string,
) {
  return `Amount transferred from ${senderAccountName} to ${recieverAccountName}`;
}

function getPartyBalanceTypeAndClassName(balance) {
  const balanceType =
    balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";
  const balanceClassName =
    balanceType === "settled"
      ? "text-default"
      : balanceType === "give"
      ? "text-error-hover"
      : "text-primary-hover";

  const balanceLabel =
    balanceType === "give"
      ? "Payable"
      : balanceType === "recieve"
      ? "Recievable"
      : balanceType === "settled"
      ? "Settled"
      : "settled";

  return [balanceLabel, balanceClassName];
}

export { getPartyBalanceTypeAndClassName };

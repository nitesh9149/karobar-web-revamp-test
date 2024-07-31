function getPartyStatus(balance) {
  return balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";
}

export { getPartyStatus };

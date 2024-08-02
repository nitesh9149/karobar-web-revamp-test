import { PARTY_OPENING_BALANCE_TYPE } from "./constants";

function getPartyStatus(balance) {
  return balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";
}

function calculateOpeningBalanceType(balance) {
  return +balance < 0
    ? PARTY_OPENING_BALANCE_TYPE.toGive
    : PARTY_OPENING_BALANCE_TYPE.toRecieve;
}

export { getPartyStatus, calculateOpeningBalanceType };

import { TRANSACTION_TYPE } from "../transaction/constants";
import { PARTY_OPENING_BALANCE_TYPE } from "./constants";
import { PartyAdjustmentType } from "./types";

function getPartyStatus(balance: number) {
  return balance === 0 ? "settled" : balance < 0 ? "give" : "receive";
}

function calculateBalanceType(balance: number | string) {
  return +balance < 0
    ? PARTY_OPENING_BALANCE_TYPE.toGive
    : PARTY_OPENING_BALANCE_TYPE.toReceive;
}

function getPartyAdjustmentTitle(balanceType: PartyAdjustmentType) {
  let title = "Balance Adjustment";

  if (balanceType === "add-balance") {
    return `${title} (+)`;
  } else if (balanceType === "reduce-balance") {
    return `${title} (-)`;
  }

  throw new Error("Unknown balanceType was passed", balanceType);
}

function isPartyAdjustmentType(type: PartyAdjustmentType) {
  return [TRANSACTION_TYPE.addBalance, TRANSACTION_TYPE.reduceBalance].includes(
    type,
  );
}

export {
  getPartyStatus,
  calculateBalanceType,
  getPartyAdjustmentTitle,
  isPartyAdjustmentType,
};

import { TRANSACTION_TYPE } from "../transaction/constants";

type PartyAdjustmentType = (typeof TRANSACTION_TYPE)[
  | "addBalance"
  | "reduceBalance"];

export type { PartyAdjustmentType };

export const PARTY_STATUS = {
  settled: "settled",
  give: "give",
  receive: "receive",
};

export const BALANCE_CLASSNAME_MAPPINGS = {
  [PARTY_STATUS.give]: "text-error-hover",
  [PARTY_STATUS.receive]: "text-primary-hover",
  [PARTY_STATUS.settled]: "text-default",
};

export const PARTY_OPENING_BALANCE_TYPE = {
  toReceive: "To Receive",
  toGive: "To Give",
};

export const PARTY_OPENING_BALANCE_TYPES = [
  { label: "toReceive", value: PARTY_OPENING_BALANCE_TYPE.toReceive },
  { label: "toReceive", value: PARTY_OPENING_BALANCE_TYPE.toGive },
];

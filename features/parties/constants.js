export const PARTY_STATUS = {
  settled: "settled",
  give: "give",
  recieve: "recieve",
};

export const BALANCE_CLASSNAME_MAPPINGS = {
  [PARTY_STATUS.give]: "text-error-hover",
  [PARTY_STATUS.recieve]: "text-primary-hover",
  [PARTY_STATUS.settled]: "text-default",
};

export const PARTY_OPENING_BALANCE_TYPE = {
  toRecieve: "To Recieve",
  toGive: "To Give",
};

export const PARTY_OPENING_BALANCE_TYPES = [
  { label: "To Receive", value: PARTY_OPENING_BALANCE_TYPE.toRecieve },
  { label: "To Give", value: PARTY_OPENING_BALANCE_TYPE.toGive },
];

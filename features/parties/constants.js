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

export const TRANSACTION_TYPE = {
  partyOpeningBalance: "party-opening-balance",
  addMoney: "add-money",
  reduceMoney: "reduce-money",
  transferBalance: "transfer-balance",
  paymentIn: "payment-in",
  paymentOut: "payment-out",
  quotation: "estimate",
  saleReturn: "sale-return",
  purchaseReturn: "purchase-return",
  income: "income",
  expense: "expense",
  sale: "sale",
  purchase: "purchase",
  addBalance: "add-balance",
  reduceBalance: "reduce-balance",
} as const;

export const TRANSACTION_STATUS = {
  paid: "PAID",
  unpaid: "UNPAID",
  partial: "PARTIAL",
};

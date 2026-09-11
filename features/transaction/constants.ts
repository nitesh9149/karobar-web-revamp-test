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
  openingBalance: "opening-balance",
  adjustBalance: "adjust-balance",
  addStock: "add",
  reduceStock: "reduce",
  balanceBd: "balance_bd",
  openingStock: "opening-stock-bd",
  salesOrder: "sales-order",
  purchaseOrder: "purchase-order",
  deliveryNote: "delivery-note",
} as const;

export const TRANSACTION_STATUS = {
  paid: "PAID",
  unpaid: "UNPAID",
  partial: "PARTIAL",
};

export const TRANSACTION_STATUS_BADGE_INTENT_MAPPING = {
  [TRANSACTION_STATUS.paid]: "primarySoft",
  [TRANSACTION_STATUS.partial]: "cyanSoft",
  [TRANSACTION_STATUS.unpaid]: "errorSoft",
};

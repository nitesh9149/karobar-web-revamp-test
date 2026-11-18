const invoiceTypes = [
  {
    label: "All Status",
    value: "all",
  },
  {
    label: "Paid",
    value: "paid",
  },
  {
    label: "Unpaid",
    value: "unpaid",
  },
  {
    label: "Partially Paid",
    value: "partiallyPaid",
  },
];

const transactionTypes = [
  { label: "All Transactions", value: "all" },
  { label: "Sales", value: "sales" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "paymentIn" },
  { label: "Payment Out", value: "paymentOut" },
  { label: "Sales Return", value: "salesReturn" },
  { label: "Purchase Return", value: "purchaseReturn" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

const reportTransactionTypes = [
  {
    label: "allTransactions",
    value: [
      "sale",
      "purchase",
      "payment-in",
      "payment-out",
      "sale-return",
      "purchase-return",
      "expense",
      "income",
      "estimate",
      "delivery-note",
      "sales-order",
      "purchase-order",
    ],
  },
  { label: "sales", value: "sale" },
  { label: "purchase", value: "purchase" },
  { label: "paymentIn", value: "payment-in" },
  { label: "paymentOut", value: "payment-out" },
  { label: "salesReturn", value: "sale-return" },
  { label: "purchaseReturn", value: "purchase-return" },
  { label: "expense", value: "expense" },
  { label: "income", value: "income" },
  { label: "quotation", value: "estimate" },
  { label: "deliveryNote", value: "delivery-note" },
  { label: "salesOrder", value: "sales-order" },
  { label: "purchaseOrder", value: "purchase-order" },
];

const staffReportTransactionTypes = [
  {
    label: "allTransactions",
    value: "all-transactions",
  },
  { label: "inventoryItems", value: "inventory-items" },
  { label: "parties", value: "parties" },
  { label: "sales", value: "sale" },
  { label: "purchase", value: "purchase" },
  { label: "paymentIn", value: "payment-in" },
  { label: "paymentOut", value: "payment-out" },
  { label: "quotation", value: "estimate" },
  { label: "deliveryNote", value: "delivery-note" },
  { label: "salesOrder", value: "sales-order" },
  { label: "purchaseOrder", value: "purchase-order" },
  { label: "expense", value: "expense" },
  { label: "otherIncome", value: "income" },
  { label: "salesReturn", value: "sale-return" },
  { label: "purchaseReturn", value: "purchase-return" },
  { label: "addBalance", value: "add-balance" },
  { label: "reduceBalance", value: "reduce-balance" },
];

const sortByOptions = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" },
  { label: "Amount: Low to High", value: "lowest" },
  { label: "Amount: High to Low", value: "highest" },
];

const partyTypes = [
  { label: "All Type", value: "all" },
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

const bankTypes = [
  { label: "All Bank", value: "all" },
  { label: "Wallet", value: "wallet" },
  { label: "NIC Asia", value: "nic" },
  { label: "Nabil Bank", value: "nabil" },
  { label: "NMB Bank", value: "nmb" },
];

const dueTypes = [
  { label: "All Type", value: "all" },
  { label: "Receivable", value: "receivable" },
  { label: "Payable", value: "payable" },
  { label: "Settled", value: "settled" },
];

const expenseCategories = [
  { label: "All Category", value: "all" },
  { label: "Management fees", value: "management" },
  { label: "Others", value: "others" },
];

const stockCategories = [
  { label: "All Category", value: "all" },
  { label: "Others", value: "other" },
];

const stockItems = [
  { label: "Ice Cream", value: "icecream" },
  { label: "Sesame Oil", value: "sesame" },
  { label: "White Pepper", value: "whitePepper" },
];

export {
  transactionTypes,
  reportTransactionTypes,
  invoiceTypes,
  sortByOptions,
  partyTypes,
  dueTypes,
  expenseCategories,
  bankTypes,
  stockCategories,
  stockItems,
  staffReportTransactionTypes,
};

type Currency = {
  code: string;
  symbol: string;
  label: string;
};

const currencies = {
  npr: {
    code: "Rs",
    symbol: "रु",
    label: "Nepalese Ruppee",
  },
  bdt: {
    code: "Tk",
    symbol: "৳",
    label: "Bangladeshi Taka",
  },
} satisfies Record<string, Currency>;

export type { Currency };
export { currencies };

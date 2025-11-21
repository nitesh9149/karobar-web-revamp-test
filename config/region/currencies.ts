class Currency {
  code: string;
  symbol: string;
  label: string;
  translation: string;

  constructor({
    code,
    symbol,
    label,
    translation,
  }: {
    code: string;
    symbol: string;
    label: string;
    translation: string;
  }) {
    this.code = code;
    this.symbol = symbol;
    this.label = label;
    this.translation = translation;
  }
}

const currencies = {
  npr: new Currency({
    code: "Rs",
    symbol: "रु",
    label: "Nepalese Ruppee",
    translation: "npr",
  }),

  bdt: {
    symbol: "৳",
    code: "Tk",
    translation: "bdt",
    label: "Bangladeshi Taka",
  },

  idr: new Currency({
    symbol: "Rp",
    code: "Rp",
    label: "Indonesian Rupiah",
    translation: "idr",
  }),

  ngn: new Currency({
    symbol: "₦",
    code: "₦",
    label: "Nigerian Naira",
    translation: "ngn",
  }),
  usd: new Currency({
    symbol: "$",
    code: "$",
    label: "Dollar",
    translation: "usd",
  }),
  php: new Currency({
    symbol: "₱",
    code: "₱",
    label: "Philippine Peso",
    translation: "php",
  }),
  thb: new Currency({
    symbol: "฿",
    code: "฿",
    label: "Thai Baht",
    translation: "thb",
  }),
};

export type { Currency };
export { currencies };

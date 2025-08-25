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
};

export type { Currency };
export { currencies };

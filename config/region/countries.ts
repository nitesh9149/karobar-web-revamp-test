type Country = {
  name: string;
  code: string;
  flag: string;
  dialCode: string;
  phoneNumberHintText: string;
  phoneNumberLength: number;
  phoneNumberValidationRegex: RegExp;

  // stores translation key rather than raw values
  provinceTerm: string;
  districtTerm: string;
  municipalityTerm: string;

  // need to implement
  panNumberTerm?: string;
  reportPanNumberTerm?: string;
  showHSCode: boolean;
};

const countries = {
  nepal: {
    name: "Nepal",
    dialCode: "+977",
    code: "np",
    flag: "/img/flags/nepal.png",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9[6-9]\d{8}$/,

    provinceTerm: "province",
    districtTerm: "district",
    municipalityTerm: "municipality",
    showHSCode: false,
  },
} satisfies Record<string, Country>;

export type { Country };
export { countries };

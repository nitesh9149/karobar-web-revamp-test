import NepaliDate from "nepali-date-converter";
import PaymentMethodEnum from "./payment-method";
import { endOfYear, getDaysInMonth, startOfYear } from "date-fns";
import {
  getYearIndex,
  monthDaysMappings,
} from "nepali-date-converter/dist/lib/nepali-date-helper";
import FiscalYearTypeEnum from "./fiscal-year-type";

class Country {
  name: string;
  code: string;
  flag: string;
  phoneNumberCode: string;
  phoneNumberHintText: string;
  phoneNumberLength: number;
  phoneNumberValidationRegex: RegExp;
  whatsAppNumber: string;
  enablePan: boolean;
  panNumberLength?: number;
  availablePaymentMethods: PaymentMethodEnum[];
  fiscalYearType: FiscalYearTypeEnum;
  enableBusinessLocation: boolean;
  amountLength: number;
  showHSCode: boolean;
  intlCodeForNumberFormat: string;
  enableBusinessArchiveAndFiscalYearClosing: boolean;
  defaultTaxRate: string;

  provinceTerm: string;
  districtTerm: string;
  municipalityTerm: string;

  panNumberTerm: string;
  reportPanNumberTerm: string;
  userSubscriptionCount: string;

  showProformaInvoice: boolean;

  importItemsSampleName: string;
  importPartiesSampleName: string;

  constructor({
    name,
    code,
    flag,
    phoneNumberCode,
    phoneNumberHintText,
    phoneNumberLength,
    phoneNumberValidationRegex,
    whatsAppNumber,
    enablePan,
    panNumberLength,
    availablePaymentMethods,
    enableBusinessLocation,
    amountLength,
    showHSCode,
    intlCodeForNumberFormat,
    enableBusinessArchiveAndFiscalYearClosing,
    defaultTaxRate,
    provinceTerm,
    municipalityTerm,
    districtTerm,
    panNumberTerm,
    reportPanNumberTerm,
    userSubscriptionCount,
    fiscalYearType,
    showProformaInvoice,
    importItemsSampleName,
    importPartiesSampleName,
  }: {
    name: string;
    code: string;
    flag: string;
    phoneNumberCode: string;
    phoneNumberHintText: string;
    phoneNumberLength: number;
    phoneNumberValidationRegex: RegExp;
    enablePan: boolean;
    availablePaymentMethods?: PaymentMethodEnum[];
    enableBusinessLocation: boolean;
    whatsAppNumber: string;
    amountLength: number;
    showHSCode: boolean;
    intlCodeForNumberFormat?: string;
    enableBusinessArchiveAndFiscalYearClosing?: boolean;
    defaultTaxRate: string;
    provinceTerm: string;
    districtTerm: string;
    municipalityTerm: string;
    panNumberTerm: string;
    reportPanNumberTerm: string;
    userSubscriptionCount: string;
    fiscalYearType?: FiscalYearTypeEnum;
    showProformaInvoice?: boolean;
    importItemsSampleName?: string;
    importPartiesSampleName?: string;
  } & (
    | { enablePan: true; panNumberLength: number }
    | { enablePan: false; panNumberLength?: number }
  )) {
    this.name = name;
    this.code = code;
    this.flag = `/img/flags/${flag}`;
    this.phoneNumberCode = phoneNumberCode;
    this.phoneNumberHintText = phoneNumberHintText;
    this.phoneNumberLength = phoneNumberLength;
    this.phoneNumberValidationRegex = phoneNumberValidationRegex;
    this.whatsAppNumber = whatsAppNumber;
    this.enablePan = enablePan;
    this.panNumberLength = panNumberLength ?? 0;
    this.availablePaymentMethods = availablePaymentMethods ?? [];
    this.enableBusinessLocation = enableBusinessLocation;
    this.amountLength = amountLength;
    this.showHSCode = showHSCode;
    this.enableBusinessArchiveAndFiscalYearClosing =
      enableBusinessArchiveAndFiscalYearClosing ?? false;
    this.intlCodeForNumberFormat = intlCodeForNumberFormat ?? "en";
    this.defaultTaxRate = defaultTaxRate;
    this.provinceTerm = provinceTerm;
    this.districtTerm = districtTerm;
    this.municipalityTerm = municipalityTerm;
    this.panNumberTerm = panNumberTerm;
    this.reportPanNumberTerm = reportPanNumberTerm;
    this.userSubscriptionCount = userSubscriptionCount;
    this.fiscalYearType = fiscalYearType ?? FiscalYearTypeEnum.calendarYear;
    this.showProformaInvoice = showProformaInvoice ?? false;
    this.importItemsSampleName = importItemsSampleName ?? "Import Items Sample";
    this.importPartiesSampleName =
      importPartiesSampleName ?? "Import Parties Sample";
  }
}

const countries = {
  nepal: new Country({
    code: "np",
    name: "Nepal",
    flag: "nepal.webp",
    phoneNumberCode: "+977",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9[6-9]\d{8}$/,
    whatsAppNumber: "+9779761812176",
    enablePan: true,
    panNumberLength: 9,
    availablePaymentMethods: [
      PaymentMethodEnum.Esewa,
      PaymentMethodEnum.Khalti,
      PaymentMethodEnum.FonepayQr,
      PaymentMethodEnum.ConnectIps,
    ],
    fiscalYearType: FiscalYearTypeEnum.shrawanToAsad,
    enableBusinessLocation: true,
    amountLength: 8,
    showHSCode: true,
    enableBusinessArchiveAndFiscalYearClosing: true,
    defaultTaxRate: "13.00",

    districtTerm: "district",
    provinceTerm: "province",
    municipalityTerm: "municipality",

    panNumberTerm: "panNumberTerm",
    reportPanNumberTerm: "reportPanNumberTerm",

    userSubscriptionCount: "2 Lakh+",
    showProformaInvoice: true,

    importItemsSampleName: "Import Items Sample",
    importPartiesSampleName: "Import Parties Sample",
  }),

  indonesia: new Country({
    name: "Indonesia",
    code: "id",
    flag: "indonesia.webp",
    phoneNumberCode: "+62",
    phoneNumberHintText: "8XXXXXXXXX",
    phoneNumberLength: 13,
    phoneNumberValidationRegex: /^8\d{9,12}$/,
    whatsAppNumber: "",
    enablePan: false,
    enableBusinessLocation: false,

    availablePaymentMethods: [PaymentMethodEnum.Tazapay],
    amountLength: 10,
    showHSCode: false,
    enableBusinessArchiveAndFiscalYearClosing: false,
    intlCodeForNumberFormat: "id",
    defaultTaxRate: "11.00",

    // change this to use actual term
    districtTerm: "district",
    provinceTerm: "province",
    municipalityTerm: "municipality",
    panNumberTerm: "panNumberTerm",
    reportPanNumberTerm: "reportPanNumberTerm",

    userSubscriptionCount: "30,000+",
    showProformaInvoice: false,

    importItemsSampleName: "Sampel Impor Barang",
    importPartiesSampleName: "Sampel Impor Pihak",
  }),

  bangladesh: new Country({
    name: "Bangladesh",
    code: "bd",
    flag: "bangladesh.webp",
    phoneNumberCode: "+88",
    phoneNumberHintText: "0XXXXXXXXXX",
    phoneNumberLength: 11,
    phoneNumberValidationRegex: /^0\d{10}$/,
    whatsAppNumber: "+8801805115449",
    enablePan: true,
    panNumberLength: 13,
    availablePaymentMethods: [PaymentMethodEnum.Bkash, PaymentMethodEnum.Qr],
    enableBusinessLocation: true,
    amountLength: 10,
    showHSCode: false,
    enableBusinessArchiveAndFiscalYearClosing: false,
    defaultTaxRate: "15.00",
    fiscalYearType: FiscalYearTypeEnum.julyToJune,
    provinceTerm: "division",
    districtTerm: "district",
    municipalityTerm: "subDistrict",
    panNumberTerm: "vatNumberTerm",
    reportPanNumberTerm: "reportVatNumberTerm",

    userSubscriptionCount: "১০,০০০+",
    showProformaInvoice: false,

    importItemsSampleName: "Import Items Sample",
    importPartiesSampleName: "Import Parties Sample",
  }),

  nigeria: new Country({
    code: "ng",
    name: "Nigeria",
    flag: "nigeria.webp",
    phoneNumberCode: "+234",
    phoneNumberHintText: "8XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^\d{10}$/,
    whatsAppNumber: "",
    enablePan: false,
    availablePaymentMethods: [PaymentMethodEnum.Flutterwave],
    enableBusinessLocation: false,
    amountLength: 10,
    showHSCode: false,
    enableBusinessArchiveAndFiscalYearClosing: false,
    defaultTaxRate: "7.50",

    districtTerm: "district",
    provinceTerm: "province",
    municipalityTerm: "municipality",

    panNumberTerm: "panNumberTerm",
    reportPanNumberTerm: "reportPanNumberTerm",

    userSubscriptionCount: "5,000+",
    showProformaInvoice: false,

    importItemsSampleName: "Import Items Sample",
    importPartiesSampleName: "Import Parties Sample",
  }),

  philippines: new Country({
    code: "ph",
    name: "Philippines",
    flag: "philippines.webp",
    phoneNumberCode: "+63",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9\d{9}$/,
    whatsAppNumber: "",
    enablePan: false,
    availablePaymentMethods: [PaymentMethodEnum.Tazapay],
    enableBusinessLocation: false,
    amountLength: 8,
    showHSCode: false,
    enableBusinessArchiveAndFiscalYearClosing: false,
    defaultTaxRate: "12.00",

    districtTerm: "district",
    provinceTerm: "province",
    municipalityTerm: "municipality",

    panNumberTerm: "panNumberTerm",
    reportPanNumberTerm: "reportPanNumberTerm",

    userSubscriptionCount: "5,000+",
    showProformaInvoice: false,

    importItemsSampleName: "Import Items Sample",
    importPartiesSampleName: "Import Contacts Sample",
  }),
};

export type { Country };
export { countries };

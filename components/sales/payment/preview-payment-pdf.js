import { Document, Page, View, Image } from "@react-pdf/renderer";
import { useBridgeContext } from "@/context/bridge-context";
import {
  PDFBodyMd,
  PDFBodyNormal,
  PDFBodySm,
  PDFHeaderSection,
  PDFHeadingMd,
  PDFHeadingXL,
  PDFTitle,
  usePDFStyle,
  toPdfImageSrc,
} from "@/components/pdf-components";
import { capitalize } from "@/utils";
import { getPartyStatus } from "@/features/parties/utils";
import { BALANCE_LABEL_MAPPINGS } from "@/features/parties/components/parties-card";
import { useStaffPermissionCheckInPdf } from "../preview-invoice-sales-purchase-pdf";

const InfoText = ({ label, value }) => {
  const { scale, pdfStyle } = usePDFStyle();
  if (!value) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
      }}
    >
      <View style={{ width: 70 * scale, flexShrink: 0 }}>
        <PDFBodySm>{label}</PDFBodySm>
      </View>
      <View style={{ width: 72 * scale }}>
        <PDFBodyMd>{value}</PDFBodyMd>
      </View>
    </View>
  );
};

const PaymentDetailSection = ({ paymentDetails }) => {
  const {
    t,
    country,
    dateFormatter,
    nepaliDateFormatter,
    adDateFormatter,
    currencyPositionFormatter,
    invoiceSettings,
  } = useBridgeContext();
  const { pdfStyle } = usePDFStyle();
  const partyStatus = getPartyStatus(paymentDetails?.party_details.balance);
  const balanceLabel = t(BALANCE_LABEL_MAPPINGS[partyStatus]);
  const isPermissionViewParty = useStaffPermissionCheckInPdf(
    `view_${paymentDetails?.party_details?.party_type}`,
  );

  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice &&
    paymentDetails?.party_details?.balance &&
    isPermissionViewParty;

  const showBothEnglishAndNepaliDateOnInvoice =
    invoiceSettings?.showBothEnglishAndNepaliDateOnInvoice ?? false;
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={pdfStyle.paymentDetailCol}>
        <InfoText
          label={`${t(
            paymentDetails?.type === "payment-in" ? "receivedFrom" : "paidTo",
          )}:`}
          value={capitalize(paymentDetails?.party_details?.name)}
        />
        <InfoText
          label={`${t("phoneNo")}:`}
          value={paymentDetails?.party_details?.phone_number}
        />

        <InfoText
          label={`${t("address")}:`}
          value={paymentDetails?.party_details?.address}
        />

        <InfoText
          label={`${t(country.reportPanNumberTerm)}:`}
          value={paymentDetails?.party_details?.pan_number}
        />
        {showPartyBalanceOnInvoice && (
          <InfoText
            label={`${t("balance")}`}
            value={
              currencyPositionFormatter(
                Math.abs(paymentDetails?.party_details?.balance),
              ) +
              " " +
              `(${balanceLabel})`
            }
          />
        )}
      </View>
      <View style={pdfStyle.paymentDetailCol}>
        <InfoText
          label={t("voucherNo")}
          value={
            paymentDetails?.manual_number
              ? paymentDetails?.manual_number?.toString().split("")
              : paymentDetails?.number
          }
        />
        <InfoText
          label={`${t("date")}`}
          value={
            paymentDetails?.date
              ? showBothEnglishAndNepaliDateOnInvoice
                ? adDateFormatter(new Date(paymentDetails.date))
                : dateFormatter(new Date(paymentDetails.date))
              : null
          }
        />
        {showBothEnglishAndNepaliDateOnInvoice && (
          <InfoText
            label={`${t("miti")}:`}
            value={
              paymentDetails?.date
                ? nepaliDateFormatter(new Date(paymentDetails.date))
                : null
            }
          />
        )}
        <InfoText
          label={`${t("paymentMode")}:`}
          value={paymentDetails?.from_account_name}
        />
      </View>
    </View>
  );
};

const AmountDetailSection = ({ paymentDetails }) => {
  const { pdfStyle } = usePDFStyle();
  const { t, numberToWordFormatter, currencyPositionFormatter } =
    useBridgeContext();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd>{t("amountInWords")}</PDFHeadingMd>
        <PDFBodySm>
          {numberToWordFormatter(paymentDetails?.total_amount ?? 0)}
        </PDFBodySm>
      </View>
      <View
        style={{
          ...pdfStyle.justifyBetween,
          width: "44%",
          alignItems: "flex-start",
        }}
      >
        <PDFHeadingXL>
          {t(
            paymentDetails?.type === "payment-in"
              ? "receivedAmount"
              : "paidAmount",
          )}
        </PDFHeadingXL>
        <PDFHeadingXL>
          {currencyPositionFormatter(paymentDetails?.total_amount ?? 0)}
        </PDFHeadingXL>
      </View>
    </View>
  );
};

const RemarksSection = ({ paymentDetails }) => {
  const { pdfStyle } = usePDFStyle();
  const { t } = useBridgeContext();
  if (!paymentDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>{t("remarks")}</PDFHeadingMd>
      <PDFBodySm>{paymentDetails.note}</PDFBodySm>
    </View>
  );
};

const TermsSection = ({ invoiceSettings }) => {
  const { pdfStyle } = usePDFStyle();
  if (
    !invoiceSettings?.termsAndConditions ||
    !invoiceSettings?.showTermsAndConditionOnInvoice
  )
    return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>Terms &amp; Conditions</PDFHeadingMd>
      <PDFBodySm>{invoiceSettings.termsAndConditions}</PDFBodySm>
    </View>
  );
};

const SignatureSection = () => {
  const { pdfStyle } = usePDFStyle();
  const { t, business, invoiceSettings } = useBridgeContext();

  if (!invoiceSettings?.showSignatureOnInvoice || !business?.signature)
    return null;

  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        alignItems: "flex-start",
        marginTop: -30,
        alignSelf: "flex-end",
      }}
    >
      <View style={pdfStyle.signature}>
        {business?.signature && (
          <Image
            alt="business signature"
            style={pdfStyle.signature}
            src={toPdfImageSrc(business.signature)}
          />
        )}
      </View>
      <PDFHeadingMd>{t("authorizedSignature")}</PDFHeadingMd>
    </View>
  );
};

const BankDetailSection = ({ accountDetail, invoiceSettings }) => {
  const { pdfStyle } = usePDFStyle();
  if (!accountDetail) return null;
  if (
    accountDetail?.account_type === "cash" ||
    !invoiceSettings.showBankAccountOnInvoice
  )
    return null;
  return (
    <View style={pdfStyle.flexCol}>
      <PDFHeadingMd>
        {accountDetail?.account_type === "wallet" ? "Wallet" : "Bank"} Details
      </PDFHeadingMd>
      <View style={pdfStyle.flexRow}>
        <PDFBodySm>
          {accountDetail?.account_type === "wallet"
            ? "Wallet Name"
            : "Bank Name"}
          :
        </PDFBodySm>
        <PDFBodyNormal>{accountDetail?.account_name}</PDFBodyNormal>
      </View>
      {accountDetail?.account_type !== "wallet" && (
        <View style={pdfStyle.flexRow}>
          <PDFBodySm>Account Name:</PDFBodySm>
          <PDFBodyNormal>{accountDetail?.account_holder}</PDFBodyNormal>
        </View>
      )}

      <View style={pdfStyle.flexRow}>
        <PDFBodySm>
          {accountDetail?.account_type === "wallet"
            ? "Wallet ID"
            : "Account Number"}
          :
        </PDFBodySm>
        <PDFBodyNormal>{accountDetail?.account_id}</PDFBodyNormal>
      </View>
    </View>
  );
};

const PAYMENT_PDF_TYPE_TITLE = {
  "payment-in": "paymentReceipt",
  "payment-out": "paymentOut",
};

const PreviewPaymentPdf = ({ paymentDetails, accountDetail }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, business, invoiceSettings } = useBridgeContext();
  const styleColor = invoiceSettings?.defaultInvoiceStyle.color || "#3ab98d";
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <PDFHeaderSection />
        <PDFTitle style={{ textTransform: "uppercase" }}>
          {t(PAYMENT_PDF_TYPE_TITLE[paymentDetails?.type])}
        </PDFTitle>
        <PaymentDetailSection paymentDetails={paymentDetails} />
        <View style={{ height: 2.5, backgroundColor: styleColor }} />
        <AmountDetailSection paymentDetails={paymentDetails} />
        {invoiceSettings?.showRemarksOnInvoice && (
          <RemarksSection paymentDetails={paymentDetails} />
        )}
        <TermsSection invoiceSettings={invoiceSettings} />
        <BankDetailSection
          accountDetail={accountDetail}
          invoiceSettings={invoiceSettings}
        />
        {business.bankQr && invoiceSettings.showBankQrOnInvoice && (
          <View style={pdfStyle.flexCol}>
            <PDFHeadingMd>{t("scanQRForPayment")}</PDFHeadingMd>
            <Image
              alt="QR scan"
              style={pdfStyle.qr}
              src={toPdfImageSrc(business.bankQr)}
            />
          </View>
        )}
        <SignatureSection />
      </Page>
    </Document>
  );
};

export { PreviewPaymentPdf };

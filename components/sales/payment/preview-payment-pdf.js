import { Document, Page, View, Image } from "@react-pdf/renderer";
import { useBridgeContext } from "@/context/bridge-context";
import {
  PDF_SCALE_MAP,
  PDFBodyMd,
  PDFBodySm,
  PDFHeaderSection,
  PDFHeadingMd,
  PDFHeadingXL,
  PDFStyleFn,
  PDFTitle,
} from "@/components/pdf-components";
import { capitalize } from "@/utils";

const InfoText = ({ label, value }) => {
  const { invoiceSettings } = useBridgeContext();
  const pdfStyle = PDFStyleFn();
  const scale = PDF_SCALE_MAP[invoiceSettings?.pageSize || "a4"];
  if (!value) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
      }}
    >
      <View style={{ width: 50 * scale, flexShrink: 0 }}>
        <PDFBodySm>{label}</PDFBodySm>
      </View>
      <View style={{ width: 72 * scale }}>
        <PDFBodyMd>{value}</PDFBodyMd>
      </View>
    </View>
  );
};

const PaymentDetailSection = ({ paymentDetails }) => {
  const { dateFormatter, invoiceSettings } = useBridgeContext();
  const pdfStyle = PDFStyleFn();
  const scale = PDF_SCALE_MAP[invoiceSettings?.pageSize || "a4"];
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={{ ...pdfStyle.flexCol, gap: 6 * scale }}>
        <InfoText
          label={
            paymentDetails?.type === "payment-in" ? "Received From" : "Paid By"
          }
          value={capitalize(paymentDetails?.party_details?.name)}
        />
        <InfoText
          label="Phone No"
          value={paymentDetails?.party_details?.phone_number}
        />
        <InfoText
          label="Address"
          value={paymentDetails?.party_details?.address}
        />
      </View>
      <View style={{ ...pdfStyle.flexCol, gap: 6 * scale }}>
        <InfoText label="Voucher No" value={paymentDetails?.number} />
        <InfoText
          label="Date"
          value={
            paymentDetails?.date
              ? dateFormatter(new Date(paymentDetails.date))
              : null
          }
        />

        <InfoText
          label="Payment Mode"
          value={paymentDetails?.from_account_name}
        />
      </View>
    </View>
  );
};

const AmountDetailSection = ({ paymentDetails }) => {
  const { numberToWordFormatter, currencyPositionFormatter, invoiceSettings } =
    useBridgeContext();
  const pdfStyle = PDFStyleFn();
  if (!invoiceSettings?.showPartyBalanceOnInvoice) return null;
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd>Amount in Words</PDFHeadingMd>
        <PDFBodySm>
          {numberToWordFormatter(paymentDetails?.total_amount ?? 0)}
        </PDFBodySm>
      </View>
      <View
        style={{
          ...pdfStyle.justifyBetween,
          width: "44%",
          alignItems: "start",
        }}
      >
        <PDFHeadingXL>Total Amount</PDFHeadingXL>
        <PDFHeadingXL>
          {currencyPositionFormatter(paymentDetails?.total_amount ?? 0)}
        </PDFHeadingXL>
      </View>
    </View>
  );
};

const RemarksSection = ({ paymentDetails }) => {
  if (!paymentDetails?.note) return null;
  const pdfStyle = PDFStyleFn();
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>Remarks</PDFHeadingMd>
      <PDFBodySm>{paymentDetails.note}</PDFBodySm>
    </View>
  );
};

const SignatureSection = () => {
  const { business, invoiceSettings } = useBridgeContext();
  const pdfStyle = PDFStyleFn();

  if (!invoiceSettings?.showSignatureOnInvoice) return null;

  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        alignItems: "flex-end",
        marginTop: 12,
        alignSelf: "flex-end",
      }}
    >
      <View style={pdfStyle.signature}>
        {business?.signature && (
          <Image
            alt="business signature"
            style={pdfStyle.signature}
            src={business.signature}
          />
        )}
      </View>
      <PDFHeadingMd>Authorized Signature</PDFHeadingMd>
    </View>
  );
};

const PAYMENT_PDF_TYPE_TITLE = {
  "payment-in": "PAYMENT IN",
  "payment-out": "PAYMENT OUT",
};

const PreviewPaymentPdf = ({ paymentDetails }) => {
  const pdfStyle = PDFStyleFn();
  return (
    <Document>
      <Page size="A4" style={pdfStyle.page}>
        <PDFHeaderSection />
        <PDFTitle>{PAYMENT_PDF_TYPE_TITLE[paymentDetails?.type]}</PDFTitle>
        <PaymentDetailSection paymentDetails={paymentDetails} />
        <View style={{ height: 2.5, backgroundColor: "#3AB98D" }} />
        <AmountDetailSection paymentDetails={paymentDetails} />
        <RemarksSection paymentDetails={paymentDetails} />
        <SignatureSection />
      </Page>
    </Document>
  );
};

export { PreviewPaymentPdf };

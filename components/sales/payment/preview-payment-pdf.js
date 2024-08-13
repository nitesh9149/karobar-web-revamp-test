import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import {
  BridgeContextProvider,
  useBridgeContext,
} from "@/context/bridge-context";
import {
  PDF_SCALE_MAP,
  PDFHeaderSection,
  PDFStyleFn,
} from "@/components/pdf-components";
import { capitalize } from "@/utils";

const InfoText = ({ label, value }) => {
  const { invoiceSettings } = useBridgeContext();
  const pdfStyle = PDFStyleFn();
  const scale = PDF_SCALE_MAP[invoiceSettings?.printPageSize || "a4"];
  if (!value) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
      }}
    >
      <Text style={{ ...pdfStyle.bodyMd, width: 50 * scale, flexShrink: 0 }}>
        {label}:
      </Text>
      <Text
        style={{
          ...pdfStyle.bodyMd,
          font: "medium",
          color: "#211f26",
          textTransform: "capitalize",
          width: 72 * scale,
        }}
      >
        {value}
      </Text>
    </View>
  );
};

const PaymentDetailSection = ({ paymentDetails }) => {
  const { dateFormatter } = useBridgeContext();
  const pdfStyle = PDFStyleFn();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={pdfStyle.paymentDetailCol}>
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
      <View style={pdfStyle.paymentDetailCol}>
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
        <Text style={pdfStyle.headingMd}>Amount in Words</Text>
        <Text style={pdfStyle.bodyMd}>
          {numberToWordFormatter(paymentDetails?.total_amount ?? 0)}
        </Text>
      </View>
      <View
        style={{
          ...pdfStyle.justifyBetween,
          width: "44%",
          alignItems: "start",
        }}
      >
        <Text style={pdfStyle.headingXl}>Total Amount</Text>
        <Text style={pdfStyle.headingXl}>
          {currencyPositionFormatter(paymentDetails?.total_amount ?? 0)}
        </Text>
      </View>
    </View>
  );
};

const RemarksSection = ({ paymentDetails }) => {
  if (!paymentDetails?.note) return null;
  const pdfStyle = PDFStyleFn();
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <Text style={pdfStyle.headingMd}>Remarks</Text>
      <Text style={pdfStyle.bodyMd}>{paymentDetails.note}</Text>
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
      <Text style={pdfStyle.headingMd}>Authorized Signature</Text>
    </View>
  );
};

const PAYMENT_PDF_TYPE_TITLE = {
  "payment-in": "PAYMENT IN",
  "payment-out": "PAYMENT OUT",
};

const PreviewPaymentPdf = ({ paymentDetails, contextValues }) => {
  return (
    <BridgeContextProvider value={contextValues}>
      <PaymentPDFContent paymentDetails={paymentDetails} />
    </BridgeContextProvider>
  );
};

const PaymentPDFContent = ({ paymentDetails }) => {
  const { invoiceSettings } = useBridgeContext();
  const pdfStyle = PDFStyleFn();
  return (
    <Document>
      <Page
        size={invoiceSettings?.printPageSize === "a5" ? "A5" : "A4"}
        style={pdfStyle.page}
      >
        <PDFHeaderSection />
        <Text style={pdfStyle.title}>
          {PAYMENT_PDF_TYPE_TITLE[paymentDetails?.type]}
        </Text>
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

import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  Image,
  Circle,
  Svg,
  PDFDownloadLink,
  BlobProvider,
} from "@react-pdf/renderer";
import { PAYMENT_TYPE_TITLE } from "./payment-form";
<<<<<<< HEAD
import { createContext, useContext, useRef } from "react";
import { useUserStore } from "@/stores/user";
import { bridgeContext, BridgeContextProvider } from "@/context/bridge-context";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils";
import { DownloadIcon, PrintIcon } from "@/components/icons";
import dynamic from "next/dynamic";
const DynamicPdfViewer = dynamic(() => import("../pdf-viewer"), {
  ssr: false,
});
=======
import { useBusiness } from "@/context/business";
>>>>>>> d608f2944c15d5a714e01826726803784e8b01b1

const pdfStyleFn = () => {
  //page size will be checked and scale will be set accordingly.
  //example for A4 pages 1.2
  const scale = 1.5;
  return StyleSheet.create({
    page: {
      display: "flex",
      flexDirection: "column",
      gap: 18.5 * scale,
      padding: 16 * scale,
    },
    title: {
      fontSize: 14 * scale,
      fontWeight: "bold",
      color: "#211f26",
      textAlign: "center",
    },
    businessLogo: { width: 34 * scale, height: 34 * scale, borderRadius: 4 },
    karobarLogo: { width: 78 * scale, height: 24 * scale },
    signature: {
      width: 80 * scale,
      height: 50 * scale,
      objectFit: "contain",
    },
    justifyBetween: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    flexCol: {
      display: "flex",
      flexDirection: "column",
      gap: 4 * scale,
    },
    flexRow: {
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      gap: 6 * scale,
    },
    headingXl: {
      fontSize: 10 * scale,
      fontWeight: "bold",
      color: "#211f26",
    },
    headingLg: { fontSize: 12 * scale, font: "semibold", color: "#211f26" },
    headingMd: {
      fontSize: 8 * scale,
      fontWeight: "semibold",
      color: "#211f26",
    },
    bodyMd: {
      fontSize: 6 * scale,
      fontWeight: "normal",
      color: "#65636d",
    },
  });
};

const Ellipsis = () => {
  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width="2"
      height="3"
      viewBox="0 0 2 3"
      fill="none"
    >
      <Circle cx="0.92582" cy="1.59364" r="0.841683" fill="#C3C3C3" />
    </Svg>
  );
};

const InfoText = ({ label, value }) => {
  const pdfStyle = pdfStyleFn();
  const scale = 1.4;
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

const PaymentDetailSection = ({ paymentDetails, pdfStyle }) => {
  const { dateFormatter } = useContext(bridgeContext);
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={pdfStyle.flexCol}>
        <InfoText
          label={
            paymentDetails?.type === "payment-in" ? "Received From" : "Paid By"
          }
          value={paymentDetails?.party_details?.name}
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
      <View style={pdfStyle.flexCol}>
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

const HeaderSection = ({ businessDetail, pdfStyle }) => {
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow }}>
        {businessDetail?.photo && (
          <Image
            style={pdfStyle.businessLogo}
            src={businessDetail.photo}
            alt={businessDetail?.name}
          />
        )}
        <View style={{ ...pdfStyle.flexCol }}>
          <Text style={pdfStyle.headingLg}>{businessDetail?.name}</Text>
          <View style={{ ...pdfStyle.flexRow, flexWrap: "wrap" }}>
            {businessDetail?.phone_number && (
              <>
                <Text style={pdfStyle.bodyMd}>
                  {businessDetail.phone_number}
                </Text>
                <Ellipsis />
              </>
            )}
            {businessDetail?.email && (
              <>
                <Text style={pdfStyle.bodyMd}>{businessDetail.email}</Text>
                <Ellipsis />
              </>
            )}
            {businessDetail?.address && (
              <Text style={pdfStyle.bodyMd}>{businessDetail.address}</Text>
            )}
          </View>
        </View>
      </View>
      <View>
        <Image
          style={pdfStyle.karobarLogo}
          src="/img/karobar-branding.png"
          alt="logo of Karobar"
        />
      </View>
    </View>
  );
};

const AmountDetailSection = ({ paymentDetails, pdfStyle }) => {
  const { numberToWordFormatter } = useContext(bridgeContext);
  const { currencyPositionFormatter } = useContext(bridgeContext);
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "58%" }}>
        <Text style={pdfStyle.headingMd}>Amount in Words</Text>
        <Text style={pdfStyle.bodyMd}>
          {numberToWordFormatter(paymentDetails?.total_amount ?? 0)}
        </Text>
      </View>
      <View
        style={{
          ...pdfStyle.justifyBetween,
          width: "41%",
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

const RemarksSection = ({ paymentDetails, pdfStyle }) => {
  if (!paymentDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "58%" }}>
      <Text style={pdfStyle.headingMd}>Remarks</Text>
      <Text style={pdfStyle.bodyMd}>{paymentDetails?.note}</Text>
    </View>
  );
};

const SignatureSection = ({ businessDetail, pdfStyle }) => {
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
        {businessDetail?.signature && (
          <Image
            alt="business signature"
            style={pdfStyle.signature}
            src={businessDetail.signature}
          />
        )}
      </View>
      <Text style={pdfStyle.headingMd}>Authorized Signature</Text>
    </View>
  );
};

const PreviewPaymentPdf = ({ businessDetail, paymentDetails }) => {
  const pdfStyle = pdfStyleFn();
  const business = useBusiness();
  console.log({ business });
  return (
    <Document>
      <Page size="A4" style={pdfStyle.page}>
        <HeaderSection businessDetail={businessDetail} pdfStyle={pdfStyle} />
        <Text style={pdfStyle.title}>
          {PAYMENT_TYPE_TITLE[paymentDetails?.type]}
        </Text>
        <PaymentDetailSection
          paymentDetails={paymentDetails}
          pdfStyle={pdfStyle}
        />
        <View style={{ height: 2.5, backgroundColor: "#3AB98D" }} />
        <AmountDetailSection
          paymentDetails={paymentDetails}
          pdfStyle={pdfStyle}
        />
        <RemarksSection paymentDetails={paymentDetails} pdfStyle={pdfStyle} />
        <SignatureSection businessDetail={businessDetail} pdfStyle={pdfStyle} />
      </Page>
    </Document>
  );
};

const DownloadPaymentPDF = ({ paymentDetails, businessDetail, isDisabled }) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  return (
    <PDFDownloadLink
      document={
        <BridgeContextProvider
          value={{
            preferences,
            dateFormatter,
            currencyPositionFormatter,
            numberToWordFormatter,
          }}
        >
          <PreviewPaymentPdf
            paymentDetails={paymentDetails}
            businessDetail={businessDetail}
          />
        </BridgeContextProvider>
      }
      fileName={`${paymentDetails?.party_details?.name} ${
        PAYMENT_TYPE_TITLE[paymentDetails?.type]
      }.pdf`}
    >
      {({ loading, error }) => (
        <div
          className={cn(
            buttonVariants({
              size: 2,
              disabled: isDisabled || !!loading || !!error,
            })
          )}
        >
          <span>
            <DownloadIcon />
          </span>
          Download PDF
        </div>
      )}
    </PDFDownloadLink>
  );
};

const PrintPaymentPDF = ({ paymentDetails, businessDetail, isDisabled }) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();

  const targetRef = useRef(null);

  const handlePrint = (url) => {
    const iframe = targetRef.current;
    iframe.src = url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };

  return (
    <>
      <iframe ref={targetRef} className="hidden" />
      <BlobProvider
        document={
          <BridgeContextProvider
            value={{
              preferences,
              dateFormatter,
              currencyPositionFormatter,
              numberToWordFormatter,
            }}
          >
            <PreviewPaymentPdf
              paymentDetails={paymentDetails}
              businessDetail={businessDetail}
            />
          </BridgeContextProvider>
        }
      >
        {({ url, loading, error }) => (
          <div
            className={cn(
              buttonVariants({
                size: 2,
                intent: "outline",
                disabled: isDisabled || !!loading || !!error,
                className: "cursor-pointer",
              })
            )}
            onClick={() => handlePrint(url)}
          >
            <span>
              <PrintIcon />
            </span>
            Print PDF
          </div>
        )}
      </BlobProvider>
    </>
  );
};

const DisplayPaymentPDF = ({ paymentDetails, businessDetail }) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  return (
    <BlobProvider
      document={
        <BridgeContextProvider
          value={{
            preferences,
            dateFormatter,
            currencyPositionFormatter,
            numberToWordFormatter,
          }}
        >
          <PreviewPaymentPdf
            paymentDetails={paymentDetails}
            businessDetail={businessDetail}
          />
        </BridgeContextProvider>
      }
    >
      {({ url, loading, error }) => (
        <div className="py-6 bg-secondary">
          {loading || error ? (
            <div className="w-[595px] h-[841px] mx-auto bg-surface animate-pulse rounded-3"></div>
          ) : (
            <div className="w-[595px] h-[841px] mx-auto rounded-3 bg-surface">
              <DynamicPdfViewer url={url} pageLoading={false} />
            </div>
          )}
        </div>
      )}
    </BlobProvider>
  );
};

export {
  PreviewPaymentPdf,
  DownloadPaymentPDF,
  DisplayPaymentPDF,
  PrintPaymentPDF,
};

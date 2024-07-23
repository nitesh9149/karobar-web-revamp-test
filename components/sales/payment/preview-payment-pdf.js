import { PreferencesProvider } from "@/context/preference";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  Image,
} from "@react-pdf/renderer";

const pdfStyle = StyleSheet.create({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 18.5,
    padding: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#211f26",
    textAlign: "center",
  },
  businessLogo: { width: 34, height: 34, borderRadius: 4 },
  karobarLogo: { width: 78, height: 24 },
  signature: { width: 100, height: 100 },
  justifyBetween: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flexCol: {
    display: "flex",
    flexDirection: "column",
  },
  flexRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headingXl: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#211f26",
  },
  headingLg: { fontSize: 12, font: "semibold", color: "#211f26" },
  headingMd: {
    fontSize: 8,
    fontWeight: "semibold",
    color: "#211f26",
  },
  bodyMd: {
    fontSize: 6,
    fontWeight: "normal",
    color: "#65636d",
  },
});

const Ellipsis = () => {
  return <span className="text-[#C3C3C3]">•</span>;
};

const InfoText = ({ label, value }) => {
  if (!value) return null;
  return (
    <View style={{ ...pdfStyle.flexRow, gap: 6 }}>
      <Text style={{ ...pdfStyle.bodyMd, width: 55, flexShrink: 0 }}>
        {label}:
      </Text>
      <Text
        style={{
          ...pdfStyle.bodyMd,
          font: "medium",
          color: "#211f26",
          width: 100,
        }}
      >
        {value}
      </Text>
    </View>
  );
};

const type = "Payment In";

const PaymentDetailSection = ({ paymentDetails }) => {
  const dateFormatter = useDateFormatter();
  return (
    <View style={pdfStyle.justifyBetween}>
      <View style={{ ...pdfStyle.flexCol, alignItems: "flex-start", gap: 6 }}>
        <InfoText
          label={type === "Payment In" ? "Received From" : "Paid By"}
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
      <View style={{ ...pdfStyle.flexCol, alignItems: "flex-start", gap: 6 }}>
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

const HeaderSection = ({ businessDetail }) => {
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexRow, gap: 6 }}>
        {businessDetail?.photo && (
          <Image
            style={pdfStyle.businessLogo}
            src={businessDetail.photo}
            alt={businessDetail?.name}
          />
        )}
        <View style={{ ...pdfStyle.flexCol, gap: 4 }}>
          <Text style={pdfStyle.headingLg}>{businessDetail?.name}</Text>
          <View style={pdfStyle.flexRow}>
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

const AmountDetailSection = ({ paymentDetails }) => {
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "start" }}>
      <View style={{ ...pdfStyle.flexCol, gap: 4, width: "60%" }}>
        <Text style={pdfStyle.headingMd}>Amount in Words</Text>
        <Text style={pdfStyle.bodyMd}>{paymentDetails?.amount_in_words}</Text>
      </View>
      <View
        style={{
          ...pdfStyle.justifyBetween,
          width: "38%",
          alignItems: "start",
        }}
      >
        <Text style={pdfStyle.headingXl}>Total Amount:</Text>
        <Text style={pdfStyle.headingXl}>
          Rs. {paymentDetails?.total_amount}
        </Text>
      </View>
    </View>
  );
};

const RemarksSection = ({ paymentDetails }) => {
  if (!paymentDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, gap: 4, width: "58%" }}>
      <Text style={pdfStyle.headingMd}>Remarks</Text>
      <Text style={pdfStyle.bodyMd}>{paymentDetails?.note}</Text>
    </View>
  );
};

const SignatureSection = ({ businessDetail }) => {
  return (
    <View
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 4,
        marginTop: 12,
        alignSelf: "flex-end",
      }}
    >
      <View style={pdfStyle.signature}>
        {businessDetail?.signature && (
          <Image
            alt="business signature"
            style={pdfStyle.signature}
            src={paymentDetails.signature}
          />
        )}
      </View>
      <Text style={pdfStyle.headingMd}>Authorized Signature</Text>
    </View>
  );
};

const PreviewPaymentPdf = ({ businessDetail, paymentDetails }) => {
  console.log("rere", paymentDetails);
  return (
    <Document>
      <PreferencesProvider>
        <Page size="a4" style={pdfStyle.page}>
          <HeaderSection businessDetail={businessDetail} />
          <Text style={pdfStyle.title}>{type}</Text>
          <PaymentDetailSection paymentDetails={paymentDetails} />
          <View style={{ height: 2.5, backgroundColor: "#3AB98D" }} />
          <AmountDetailSection paymentDetails={paymentDetails} />
          <RemarksSection paymentDetails={paymentDetails} />
          <SignatureSection businessDetail={businessDetail} />
        </Page>
      </PreferencesProvider>
    </Document>
  );
};

export { PreviewPaymentPdf };

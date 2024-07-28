import { PreferencesProvider } from "@/context/preference";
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
  PDFViewer,
} from "@react-pdf/renderer";
import { Fragment } from "react";

const scale = 1.5;
const pdfStyleFn = () => {
  //page size will be checked and scale will be set accordingly.
  //example for A4 pages 1.2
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

const InvoiceDetailsection = ({ invoiceDetails, pdfStyle }) => {
  const dateFormatter = useDateFormatter();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={pdfStyle.flexCol}>
        <InfoText label="Party" value={invoiceDetails?.party_details?.name} />
        <InfoText
          label="Phone No"
          value={invoiceDetails?.party_details?.phone_number}
        />
        <InfoText
          label="Address"
          value={invoiceDetails?.party_details?.address}
        />
      </View>
      <View style={pdfStyle.flexCol}>
        <InfoText label="Invoice No" value={invoiceDetails?.number} />
        <InfoText
          label="Invoice Date"
          value={
            invoiceDetails?.date
              ? dateFormatter(new Date(invoiceDetails.date))
              : null
          }
        />
        <InfoText
          label="Payment Mode"
          value={invoiceDetails?.from_account_name}
        />
        <InfoText
          label="Due Date"
          value={
            invoiceDetails?.due_date
              ? dateFormatter(new Date(invoiceDetails.due_date))
              : null
          }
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
                <Text style={pdfStyle.bodyMd}>
                  {businessDetail.email}@gmail.com
                </Text>
                <Ellipsis />
              </>
            )}
            {businessDetail?.address && (
              <Text style={pdfStyle.bodyMd}>
                {businessDetail.address},Nepal ponox
              </Text>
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

const AmountDetailSection = ({ invoiceDetails, pdfStyle }) => {
  const numberToWordFormatter = useNumberToWordFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "58%" }}>
        <Text style={pdfStyle.headingMd}>Amount in Words</Text>
        <Text style={pdfStyle.bodyMd}>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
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
          {currencyFormatter(invoiceDetails?.total_amount ?? 0)}
        </Text>
      </View>
    </View>
  );
};

const RemarksSection = ({ invoiceDetails, pdfStyle }) => {
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "58%" }}>
      <Text style={pdfStyle.headingMd}>Remarks</Text>
      <Text style={pdfStyle.bodyMd}>{invoiceDetails?.note}</Text>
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

const PreviewInvoicePdf = ({ businessDetail, invoiceDetails }) => {
  const pdfStyle = pdfStyleFn();
  console.log("details", invoiceDetails);
  return (
    <Document>
      <PreferencesProvider>
        <Page size="A4" style={pdfStyle.page}>
          <HeaderSection businessDetail={businessDetail} pdfStyle={pdfStyle} />
          <Text style={pdfStyle.title}>
            {INVOICE_TYPE_TITLE[invoiceDetails?.type]}
          </Text>
          <InvoiceDetailsection
            invoiceDetails={invoiceDetails}
            pdfStyle={pdfStyle}
          />
          <InvoiceTable data={data} />
          <AmountDetailSection
            invoiceDetails={invoiceDetails}
            pdfStyle={pdfStyle}
          />
          <RemarksSection invoiceDetails={invoiceDetails} pdfStyle={pdfStyle} />
          <SignatureSection
            businessDetail={businessDetail}
            pdfStyle={pdfStyle}
          />
        </Page>
      </PreferencesProvider>
    </Document>
  );
};

const INVOICE_TYPE_TITLE = {
  sale: "Sales Invoice",
  "sale-return": "Sales Return",
};
const data = [
  {
    firstName: "hari",
    lastName: "kumar",
    startDate: "2021",
    endDate: "2023",
    days: "3",
    info: "dljasdka jdlajd jaldkjladlaj dlaj",
  },
];
const tableStyles = StyleSheet.create({
  table: {
    width: "100%",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    borderTop: "1px solid #EEE",
    paddingTop: 8,
    paddingBottom: 8,
  },
  header: {
    borderTop: "none",
    backgroundColor: "#3AB98D",
  },
  paddingLeftRight: {
    paddingLeft: 8,
    paddingRight: 8,
  },
  white: {
    color: "#FFFFFF",
  },
  bold: {
    fontWeight: "bold",
  },
  headerTitle: {
    color: "#FFFFFF",
  },
  // So Declarative and unDRY 👌
  col1: {
    width: "27%",

    borderRight: "1px solid #E6E3E9",
  },
  col2: {
    width: "15%",
    borderRight: "1px solid #E6E3E9",
  },
  col3: {
    width: "15%",
    borderRight: "1px solid #E6E3E9",
  },
  col4: {
    width: "20%",
    borderRight: "1px solid #E6E3E9",
  },
  col5: {
    width: "27%",
  },
});

function InvoiceTable({ data }) {
  const pdfStyle = pdfStyleFn();
  return (
    <View style={tableStyles.table}>
      <View style={[tableStyles.row, tableStyles.bold, tableStyles.header]}>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Name
          </Text>
        </View>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Quantity
          </Text>
        </View>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Rate
          </Text>
        </View>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Discount
          </Text>
        </View>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Tax
          </Text>
        </View>
        <View style={tableStyles.col1}>
          <Text
            style={[
              pdfStyle.bodyMd,
              tableStyles.white,
              tableStyles.paddingLeftRight,
            ]}
          >
            Amount
          </Text>
        </View>
      </View>
      {data.map((row, i) => (
        <View key={i} style={tableStyles.row} wrap={false}>
          <Text style={tableStyles.col1}>
            <Text style={tableStyles.bold}>{row.lastName}</Text>,{" "}
            {row.firstName}
          </Text>
          <Text style={tableStyles.col2}>{row.startDate}</Text>
          <Text style={tableStyles.col3}>{row.endDate}</Text>
          <Text style={tableStyles.col4}>
            <Text style={tableStyles.bold}>{row.days}</Text>
          </Text>
          <Text style={tableStyles.col5}>{row.info}</Text>
        </View>
      ))}
    </View>
  );
}
function TableRow({ items }) {
  const rows = items.map((item) => (
    <View style={styles.row} key={item.sr.toString()}>
      <Text style={styles.description}>{item.desc}</Text>
      <Text style={styles.xyz}>{item.xyz}</Text>
    </View>
  ));
  return <Fragment>{rows}</Fragment>;
}

export { PreviewInvoicePdf };

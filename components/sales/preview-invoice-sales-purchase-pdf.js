import { useFeatureSetting } from "@/context/feature-setting";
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
} from "@react-pdf/renderer";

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
    bodyBoldMd: {
      fontSize: 6 * scale,
      fontWeight: "semibold",
      color: "#211f26",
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
const InfoTextCompact = ({ label, value }) => {
  const pdfStyle = pdfStyleFn();
  if (!value) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
        width: "33%",
      }}
    >
      <Text style={{ ...pdfStyle.bodyMd, flexShrink: 0 }}>{label}:</Text>
      <Text
        style={{
          ...pdfStyle.bodyMd,
          font: "medium",
          color: "#211f26",
          textTransform: "capitalize",
        }}
      >
        {value}
      </Text>
    </View>
  );
};

const InvoiceDetailsection = ({
  invoiceDetails,
  pdfStyle,
  type = "standard",
}) => {
  const dateFormatter = useDateFormatter();
  return (
    <>
      {type === "standard" && (
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View style={pdfStyle.flexCol}>
            <InfoText
              label="Party"
              value={
                invoiceDetails?.party_details?.name ||
                `On ${invoiceDetails?.from_account_name}`
              }
            />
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
      )}
      {type === "compact" && (
        <View
          style={{
            ...pdfStyle.justifyBetween,
            flexWrap: "wrap",
            rowGap: 4 * scale,
          }}
        >
          <InfoTextCompact
            label="Party"
            value={
              invoiceDetails?.party_details?.name ||
              `On ${invoiceDetails?.from_account_name}`
            }
          />
          <InfoTextCompact
            label="Phone No"
            value={invoiceDetails?.party_details?.phone_number}
          />
          <InfoTextCompact
            label="Address"
            value={invoiceDetails?.party_details?.address}
          />
          <InfoTextCompact label="Invoice No" value={invoiceDetails?.number} />
          <InfoTextCompact
            label="Invoice Date"
            value={
              invoiceDetails?.date
                ? dateFormatter(new Date(invoiceDetails.date))
                : null
            }
          />
          <InfoTextCompact
            label="Payment Mode"
            value={invoiceDetails?.from_account_name}
          />
          <InfoTextCompact
            label="Due Date"
            value={
              invoiceDetails?.due_date
                ? dateFormatter(new Date(invoiceDetails.due_date))
                : null
            }
          />
        </View>
      )}
    </>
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

const AmountDetailSection = ({ invoiceDetails, pdfStyle }) => {
  const numberToWordFormatter = useNumberToWordFormatter();
  return (
    <View style={{ ...pdfStyle.justifyBetween }}>
      <View style={{ ...pdfStyle.flexCol }}>
        <Text style={pdfStyle.headingMd}>Amount in Words</Text>
        <Text style={pdfStyle.bodyMd}>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
        </Text>
      </View>
    </View>
  );
};

const RemarksSection = ({ businessDetail, pdfStyle }) => {
  if (!businessDetail?.meta?.invoice_settings?.terms_and_conditions)
    return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "58%" }}>
      <Text style={pdfStyle.headingMd}>Terms &amp; Conditions</Text>
      <Text style={pdfStyle.bodyMd}>
        {businessDetail?.meta?.invoice_settings?.terms_and_conditions}
      </Text>
    </View>
  );
};

const BankDetailSection = ({ accountDetail, pdfStyle }) => {
  return (
    <View style={pdfStyle.flexCol}>
      <Text style={pdfStyle.headingMd}>Bank Details</Text>
      <View style={pdfStyle.flexRow}>
        <Text style={{ ...pdfStyle.bodyMd, width: "70px" }}>Bank Name:</Text>
        <Text style={pdfStyle.bodyBoldMd}>{accountDetail?.account_name}</Text>
      </View>
      <View style={pdfStyle.flexRow}>
        <Text style={{ ...pdfStyle.bodyMd, width: "70px" }}>Account Name:</Text>
        <Text style={pdfStyle.bodyBoldMd}>{accountDetail?.account_holder}</Text>
      </View>
      <View style={pdfStyle.flexRow}>
        <Text style={{ ...pdfStyle.bodyMd, width: "70px" }}>
          Account Number:
        </Text>
        <Text style={pdfStyle.bodyBoldMd}>{accountDetail?.account_id}</Text>
      </View>
    </View>
  );
};

const BillingDetailSection = ({
  invoiceDetails,
  pdfStyle,
  type = "standard",
}) => {
  const amountDueStyle =
    type === "standard"
      ? {
          ...pdfStyle.flexRow,
          borderTop: "1px dotted #C3C3C3",
          borderBottom: "1px dotted #C3C3C3",
          paddingTop: 4,
          paddingBottom: 4,
        }
      : {
          ...pdfStyle.flexRow,
        };
  const amountDueTextStyle =
    type === "standard"
      ? { ...pdfStyle.headingMd, width: "90px" }
      : { ...pdfStyle.bodyBoldMd, width: "90px" };
  const currencyFormatter = useCurrencyPositionFormatter();
  const billingItems = invoiceDetails?.items;
  const additionalCharges = invoiceDetails?.details.meta.additional_charges;
  const totalCharges = additionalCharges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0
  );
  const roundOff = Number(invoiceDetails?.details.round_off);
  const receivedAmount = Number(invoiceDetails?.used_amount);
  let subtotal = 0;
  for (let i = 0; i < billingItems?.length; i++) {
    const normalAmount =
      Number(billingItems[i].quantity) * Number(billingItems[i].rate);
    const discountAmount =
      (normalAmount * Number(billingItems[i].discount_percent)) / 100;
    const discountedAmount = normalAmount - discountAmount;
    const taxAmount =
      (discountedAmount * Number(billingItems[i].tax_percent)) / 100;
    const itemTotal = normalAmount - discountAmount + taxAmount;
    subtotal = subtotal + itemTotal;
  }
  const discountAmount =
    subtotal * (Number(invoiceDetails?.details.discount_percent) / 100);
  const discountedAmount = subtotal - discountAmount;
  const taxAmount =
    discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
  const totalAmount =
    subtotal - discountAmount + taxAmount + totalCharges + roundOff;
  const amountDue = totalAmount - receivedAmount;
  return (
    <View style={{ ...pdfStyle.flexCol, rowGap: 6 * scale }}>
      <View style={pdfStyle.flexRow}>
        <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>Sub Total:</Text>
        <Text style={pdfStyle.bodyBoldMd}>{currencyFormatter(subtotal)}</Text>
      </View>
      {Number(invoiceDetails?.details.discount_percent) && (
        <View style={pdfStyle.flexRow}>
          <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>
            Discount({Number(invoiceDetails?.details.discount_percent)}%):
          </Text>
          <Text style={pdfStyle.bodyBoldMd}>
            {currencyFormatter(discountAmount)}
          </Text>
        </View>
      )}
      {Number(invoiceDetails?.details.tax_percent) && (
        <View style={pdfStyle.flexRow}>
          <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>
            Tax({Number(invoiceDetails?.details.tax_percent)}%):
          </Text>
          <Text style={pdfStyle.bodyBoldMd}>
            {currencyFormatter(taxAmount)}
          </Text>
        </View>
      )}
      {additionalCharges?.map((charge, i) => (
        <View key={i} style={pdfStyle.flexRow}>
          <Text style={{ ...pdfStyle.bodyBoldMd, width: "90px" }}>
            {charge.title}
          </Text>
          <Text style={pdfStyle.bodyBoldMd}>
            {currencyFormatter(charge.charge)}
          </Text>
        </View>
      ))}
      {roundOff && (
        <View style={pdfStyle.flexRow}>
          <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>Round Off:</Text>
          <Text style={pdfStyle.bodyBoldMd}>{currencyFormatter(roundOff)}</Text>
        </View>
      )}

      <View style={pdfStyle.flexRow}>
        <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>Total Amount:</Text>
        <Text style={pdfStyle.bodyBoldMd}>
          {currencyFormatter(totalAmount)}
        </Text>
      </View>
      {receivedAmount && (
        <View style={pdfStyle.flexRow}>
          <Text style={{ ...pdfStyle.bodyMd, width: "90px" }}>
            Received Amount:
          </Text>
          <Text style={pdfStyle.bodyBoldMd}>
            {currencyFormatter(receivedAmount)}
          </Text>
        </View>
      )}
      {receivedAmount && (
        <View style={amountDueStyle}>
          <Text style={amountDueTextStyle}>Amount Due:</Text>
          <Text
            style={
              type === "standard" ? pdfStyle.headingMd : pdfStyle.bodyBoldMd
            }
          >
            {currencyFormatter(amountDue)}
          </Text>
        </View>
      )}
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

const StandardPreviewInvoicePdf = ({
  businessDetail,
  invoiceDetails,
  accountDetail,
}) => {
  const pdfStyle = pdfStyleFn();
  return (
    <Document>
      <PreferencesProvider>
        <Page size="A4" style={pdfStyle.page}>
          <HeaderSection businessDetail={businessDetail} pdfStyle={pdfStyle} />
          <Text style={pdfStyle.title}>
            {INVOICE_TYPE_TITLE[invoiceDetails?.type]}
          </Text>
          <InvoiceDetailsection
            type="standard"
            invoiceDetails={invoiceDetails}
            pdfStyle={pdfStyle}
          />
          <InvoiceTable type="standard" billingItems={invoiceDetails?.items} />
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <AmountDetailSection
                invoiceDetails={invoiceDetails}
                pdfStyle={pdfStyle}
              />
              <RemarksSection
                businessDetail={businessDetail}
                pdfStyle={pdfStyle}
              />
              <BankDetailSection
                accountDetail={accountDetail}
                pdfStyle={pdfStyle}
              />
            </View>
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <BillingDetailSection
                invoiceDetails={invoiceDetails}
                pdfStyle={pdfStyle}
                type="standard"
              />
              <SignatureSection
                businessDetail={businessDetail}
                pdfStyle={pdfStyle}
              />
            </View>
          </View>
        </Page>
      </PreferencesProvider>
    </Document>
  );
};

const CompactPreviewInvoicePdf = ({
  businessDetail,
  invoiceDetails,
  accountDetail,
}) => {
  const pdfStyle = pdfStyleFn();
  return (
    <Document>
      <PreferencesProvider>
        <Page size="A4" style={{ ...pdfStyle.page, gap: 8 * scale }}>
          <HeaderSection businessDetail={businessDetail} pdfStyle={pdfStyle} />
          <Text style={{ ...pdfStyle.title, fontSize: 10 * scale }}>
            {INVOICE_TYPE_TITLE[invoiceDetails?.type]}
          </Text>
          <InvoiceDetailsection
            type="compact"
            invoiceDetails={invoiceDetails}
            pdfStyle={pdfStyle}
          />
          <InvoiceTable type="compact" billingItems={invoiceDetails?.items} />
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <AmountDetailSection
                invoiceDetails={invoiceDetails}
                pdfStyle={pdfStyle}
              />
              <RemarksSection
                businessDetail={businessDetail}
                pdfStyle={pdfStyle}
              />
              <BankDetailSection
                accountDetail={accountDetail}
                pdfStyle={pdfStyle}
              />
            </View>
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <BillingDetailSection
                invoiceDetails={invoiceDetails}
                pdfStyle={pdfStyle}
                type="compact"
              />
              <SignatureSection
                businessDetail={businessDetail}
                pdfStyle={pdfStyle}
              />
            </View>
          </View>
        </Page>
      </PreferencesProvider>
    </Document>
  );
};

const INVOICE_TYPE_TITLE = {
  sale: "Sales Invoice",
  "sale-return": "Sales Return",
};
const tableStyles = StyleSheet.create({
  table: {
    width: "100%",
    border: "1px solid #E6E3E9",
  },
  row: {
    display: "flex",
    flexDirection: "row",
    borderTop: "1px solid #EEE",
  },
  header: {
    borderTop: "none",
    backgroundColor: "#3AB98D",
  },
  compactHeader: {
    borderTop: "none",
    color: "#211F26",
    backgroundColor: "#FAF9FB",
  },
  bodyMd: {
    fontSize: 6 * scale,
    fontWeight: "normal",
    color: "#211F26",
  },
  paddingLeftRight: {
    paddingLeft: 8,
    paddingRight: 8,
  },
  paddingTopBottom: {
    paddingTop: 8,
    paddingBottom: 8,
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
  colNum: {
    width: "5%",
    borderRight: "1px solid #E6E3E9",
  },
  col1: {
    width: "20%",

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
    width: "15%",
    borderRight: "1px solid #E6E3E9",
  },
  col5: {
    width: "15%",
    borderRight: "1px solid #E6E3E9",
  },
  col6: {
    width: "15%",
  },
});

const TableHeaderText = ({ label, type }) => {
  const pdfStyle = pdfStyleFn();
  const textStyle =
    type == "standard"
      ? [
          { ...pdfStyle.bodyMd, color: "#FFFFFF" },
          tableStyles.paddingLeftRight,
          tableStyles.paddingTopBottom,
          ,
        ]
      : [
          pdfStyle.bodyBoldMd,
          tableStyles.paddingLeftRight,
          tableStyles.paddingTopBottom,
        ];
  return <Text style={textStyle}>{label}</Text>;
};

function InvoiceTable({ billingItems, type = "standard" }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const headerStyle =
    type === "standard" ? tableStyles.header : tableStyles.compactHeader;
  return (
    <View style={tableStyles.table}>
      <View style={[tableStyles.row, headerStyle]}>
        <View style={tableStyles.colNum}>
          <TableHeaderText label="S.N" type={type} />
        </View>
        <View style={tableStyles.col1}>
          <TableHeaderText label="Name" type={type} />
        </View>
        <View style={tableStyles.col2}>
          <TableHeaderText label="Quantity" type={type} />
        </View>
        <View style={tableStyles.col3}>
          <TableHeaderText label="Rate" type={type} />
        </View>
        <View style={tableStyles.col4}>
          <TableHeaderText label="Discount" type={type} />
        </View>
        <View style={tableStyles.col5}>
          <TableHeaderText label="Tax" type={type} />
        </View>
        <View style={tableStyles.col6}>
          <TableHeaderText label="Amount" type={type} />
        </View>
      </View>
      {billingItems?.map((row, i) => {
        const normalAmount = Number(row.quantity) * Number(row.rate);
        const discountAmount =
          (normalAmount * Number(row.discount_percent)) / 100;
        const discountedAmount = normalAmount - discountAmount;
        const taxAmount = (discountedAmount * Number(row.tax_percent)) / 100;
        const itemTotal = normalAmount - discountAmount + taxAmount;
        return (
          <View key={i} style={tableStyles.row}>
            <Text
              style={[
                tableStyles.colNum,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {i + 1}
            </Text>
            <Text
              style={[
                tableStyles.col1,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {row.item_name}
            </Text>
            <Text
              style={[
                tableStyles.col2,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {Number(row.quantity)} {row.primary_unit_title}
            </Text>
            <Text
              style={[
                tableStyles.col3,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {currencyFormatter(row.rate)}
            </Text>
            <Text
              style={[
                tableStyles.col4,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {currencyFormatter(discountAmount)}{" "}
              <Text style={{ color: "#65636D", fontSize: 5 * scale }}>
                ({row.discount_percent}%)
              </Text>
            </Text>
            <Text
              style={[
                tableStyles.col5,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {currencyFormatter(taxAmount)}{" "}
              <Text style={{ color: "#65636D", fontSize: 5 * scale }}>
                ({Number(row.tax_percent)}%)
              </Text>
            </Text>
            <Text
              style={[
                tableStyles.col6,
                tableStyles.bodyMd,
                tableStyles.paddingLeftRight,
                tableStyles.paddingTopBottom,
              ]}
            >
              {currencyFormatter(itemTotal)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
export { StandardPreviewInvoicePdf, CompactPreviewInvoicePdf };

import { Document, Page, View, Image, Text } from "@react-pdf/renderer";
import { useBridgeContext } from "@/context/bridge-context";
import {
  DottedLine,
  PDFBodyMd,
  PDFBodyMdThermal,
  PDFBodyMdCompact,
  PDFBodyNormal,
  PDFBodyNormalCompact,
  PDFBodySm,
  PDFBodySmCompact,
  PDFBodySmThermal,
  PDFCompactHeaderSection,
  PDFHeaderSection,
  PDFHeadingLgThermal,
  PDFHeadingMd,
  PDFHeadingXL,
  PDFInvoiceTable,
  PDFInvoiceTableCell,
  PDFInvoiceTableCellCompact,
  PDFInvoiceTableCellThermal,
  PDFInvoiceTableHead,
  PDFInvoiceTableHeadCompact,
  PDFInvoiceTableHeadThermal,
  PDFInvoiceTableSubcell,
  PDFInvoiceTableSubcellThermal,
  PDFTableRow,
  PDFThermalHeaderSection,
  PDFTitle,
  usePDFStyle,
  getFontFamily,
  insertSpacesEvery,
} from "@/components/pdf-components";
import { capitalize } from "@/utils";
import {
  INVOICE_TYPE_AMOUNT,
  INVOICE_TYPE_DATE,
  INVOICE_TYPE_TITLE_CASH,
} from "./create-edit-invoice-form";
import { getPartyStatus } from "@/features/parties/utils";
import { PARTY_STATUS } from "@/features/parties/constants";

const InfoText = ({ label, value, showValue = false }) => {
  const { scale, pdfStyle } = usePDFStyle();
  if (!value && !showValue) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
        alignItems: "flex-start",
      }}
    >
      <View style={{ width: 60 * scale, flexShrink: 0 }}>
        <PDFBodySm>{label}</PDFBodySm>
      </View>
      <View style={{ width: 100 * scale }}>
        <PDFBodyMd>{value}</PDFBodyMd>
      </View>
    </View>
  );
};

const InfoTextCompact = ({ label, value, showValue = false }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (!value && !showValue) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "flex-start",
        alignItems: "flex-start",
        width: "33%",
      }}
    >
      <View style={{ flexShrink: 0 }}>
        <PDFBodySmCompact>{label}:</PDFBodySmCompact>
      </View>
      <View style={{ width: 85 * scale }}>
        <PDFBodyMdCompact>{value}</PDFBodyMdCompact>
      </View>
    </View>
  );
};

const InfoTextThermal = ({ label, value, showValue = false }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (!value && !showValue) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "space-between",
        alignItems: "center",
        gap: 2 * scale,
        color: "black",
        width: "100%",
      }}
    >
      <PDFBodySmThermal>{label}</PDFBodySmThermal>
      <View style={{ width: "70%", textAlign: "right" }}>
        <PDFBodyMdThermal>{value}</PDFBodyMdThermal>
      </View>
    </View>
  );
};

const InfoTextThermalForInvoiceNumber = ({ label, value }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (!value) return null;
  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        justifyContent: "space-between",
        alignItems: "center",
        gap: 2 * scale,
        color: "black",
        width: "100%",
      }}
    >
      <PDFBodySmThermal>{label}</PDFBodySmThermal>
      <View style={{ width: "70%", textAlign: "right" }}>
        <PDFBodyMdThermal>{"#" + value}</PDFBodyMdThermal>
      </View>
    </View>
  );
};

const InvoiceDetailsection = ({
  invoiceDetails,
  type = "standard",
  invoiceSettings,
}) => {
  const { dateFormatter } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceLabel = BALANCE_LABEL_MAPPINGS[partyStatus];
  const isQuotation = invoiceDetails?.type === "estimate";

  const isPermissionViewParty = useStaffPermissionCheckInPdf(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const isPaymentCredit = !isQuotation
    ? Number(invoiceDetails?.used_amount) === 0
    : false;

  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice && isPermissionViewParty;

  return (
    <>
      {type === "standard" && (
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View style={pdfStyle.paymentDetailCol}>
            <InfoText
              label="Party:"
              value={
                capitalize(invoiceDetails?.party_details.name) ||
                INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type]
              }
            />
            <InfoText
              label="Address:"
              value={invoiceDetails?.party_details?.address}
            />
            <InfoText
              label="Phone No:"
              value={invoiceDetails?.party_details?.phone_number}
            />

            <InfoText
              label="PAN No:"
              value={invoiceDetails?.party_details?.pan_number}
            />
            {showPartyBalanceOnInvoice && (
              <InfoText
                label="Balance:"
                showValue={true}
                value={
                  invoiceDetails?.party_details?.balance
                    ? currencyPositionFormatter(
                        Math.abs(invoiceDetails?.party_details?.balance),
                      ) +
                      " " +
                      `(${balanceLabel})`
                    : currencyPositionFormatter(0)
                }
              />
            )}
          </View>
          <View style={pdfStyle.paymentDetailCol}>
            <InfoText
              label={INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]}
              value={
                invoiceDetails?.manual_number
                  ? invoiceDetails?.manual_number
                  : invoiceDetails?.number
              }
            />
            <InfoText
              label={INVOICE_TYPE_DATE[invoiceDetails?.type]}
              value={
                invoiceDetails?.date
                  ? dateFormatter(new Date(invoiceDetails.date))
                  : null
              }
            />
            <InfoText
              label="Payment Mode:"
              value={
                isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name
              }
            />
            <InfoText
              label={isQuotation ? "Valid Upto:" : "Due Date:"}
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
            alignItems: "flex-start",
            rowGap: 4 * scale,
          }}
        >
          <InfoTextCompact
            label={INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]}
            value={
              invoiceDetails?.manual_number
                ? invoiceDetails?.manual_number
                : invoiceDetails?.number
            }
          />
          <InfoTextCompact
            label={INVOICE_TYPE_DATE[invoiceDetails?.type]}
            value={
              invoiceDetails?.date
                ? dateFormatter(new Date(invoiceDetails.date))
                : null
            }
          />
          <InfoTextCompact
            label="Payment Mode"
            value={
              isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name
            }
          />
          <InfoTextCompact
            label={isQuotation ? "Valid Upto" : "Due Date"}
            value={
              invoiceDetails?.due_date
                ? dateFormatter(new Date(invoiceDetails.due_date))
                : null
            }
          />
          <InfoTextCompact
            label="Party"
            value={
              invoiceDetails?.party_details?.name ||
              INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type]
            }
          />

          <InfoTextCompact
            label="Address"
            value={invoiceDetails?.party_details?.address}
          />

          <InfoTextCompact
            label="Phone No"
            value={invoiceDetails?.party_details?.phone_number}
          />

          <InfoTextCompact
            label="PAN No"
            value={invoiceDetails?.party_details?.pan_number}
          />
          {showPartyBalanceOnInvoice && (
            <InfoTextCompact
              label="Balance"
              value={
                invoiceDetails?.party_details?.balance
                  ? currencyPositionFormatter(
                      Math.abs(invoiceDetails?.party_details?.balance),
                    ) +
                    " " +
                    `(${balanceLabel})`
                  : currencyPositionFormatter(0)
              }
            />
          )}
        </View>
      )}
    </>
  );
};
const InvoiceDetailsectionThermal = ({ invoiceDetails, invoiceSettings }) => {
  const { dateFormatter } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceLabel = BALANCE_LABEL_MAPPINGS_THERMAL[partyStatus] + ":";
  const isQuotation = invoiceDetails?.type === "estimate";

  const isPermissionViewParty = useStaffPermissionCheckInPdf(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice && isPermissionViewParty;

  const isPaymentCredit = !isQuotation
    ? Number(invoiceDetails?.used_amount) === 0
    : false;
  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        alignItems: "center",
        width: "100%",
        gap: 2 * scale,
      }}
    >
      <InfoTextThermalForInvoiceNumber
        label={INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]}
        value={
          invoiceDetails?.manual_number
            ? invoiceDetails?.manual_number
            : invoiceDetails?.number
        }
      />
      <InfoTextThermal
        label={INVOICE_TYPE_DATE[invoiceDetails?.type]}
        value={
          invoiceDetails?.date
            ? dateFormatter(new Date(invoiceDetails.date))
            : null
        }
      />

      <InfoTextThermal
        label={isQuotation ? "Valid Upto:" : "Due Date:"}
        value={
          invoiceDetails?.due_date
            ? dateFormatter(new Date(invoiceDetails.due_date))
            : null
        }
      />

      <InfoTextThermal
        label="Payment Mode:"
        value={isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name}
      />

      <DottedLine />

      <InfoTextThermal
        label={PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type]}
        value={
          capitalize(invoiceDetails?.party_details.name) ||
          INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type]
        }
      />
      <InfoTextThermal
        label="Address:"
        value={invoiceDetails?.party_details?.address}
      />
      <InfoTextThermal
        label="Phone No:"
        value={invoiceDetails?.party_details?.phone_number}
      />

      <InfoTextThermal
        label="PAN No:"
        value={invoiceDetails?.party_details?.pan_number}
      />
      {showPartyBalanceOnInvoice && (
        <InfoTextThermal
          label={balanceLabel}
          showValue={true}
          value={currencyPositionFormatter(
            Math.abs(invoiceDetails?.party_details?.balance),
          )}
        />
      )}
    </View>
  );
};

const InvoiceTable = ({ billingItems, styleColor, invoiceSettings, user }) => {
  const { currencyPositionFormatter } = useBridgeContext();
  const backgroundColor = styleColor;
  const showDiscountColumn = billingItems?.some(
    (item) => Number(item.discount_amount) > 0,
  );

  return (
    <PDFInvoiceTable>
      <PDFTableRow>
        <PDFInvoiceTableHead backgroundColor={backgroundColor} flexBasis="6%">
          S.N
        </PDFInvoiceTableHead>
        {user?.country?.code === "np" &&
          !invoiceSettings?.hideHsCodeOnInvoice && (
            <PDFInvoiceTableHead
              backgroundColor={backgroundColor}
              flexBasis="13%"
            >
              HS Code
            </PDFInvoiceTableHead>
          )}
        <PDFInvoiceTableHead
          backgroundColor={backgroundColor}
          textAlign="left"
          flexBasis="22%"
        >
          Name
        </PDFInvoiceTableHead>
        <PDFInvoiceTableHead backgroundColor={backgroundColor} flexBasis="15%">
          Qty
        </PDFInvoiceTableHead>
        <PDFInvoiceTableHead
          backgroundColor={backgroundColor}
          textAlign="right"
        >
          Rate
        </PDFInvoiceTableHead>
        {showDiscountColumn && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            flexBasis="17%"
          >
            Discount
          </PDFInvoiceTableHead>
        )}
        {/* <PDFInvoiceTableHead backgroundColor={backgroundColor} color={color}>
          Tax
        </PDFInvoiceTableHead> */}
        <PDFInvoiceTableHead
          backgroundColor={backgroundColor}
          borderRightWidth={0}
          textAlign="right"
        >
          Amount
        </PDFInvoiceTableHead>
      </PDFTableRow>
      {billingItems?.map((item, i) => {
        const normalAmount = Number(item.quantity) * Number(item.rate);
        const discountAmount = Number(item.discount_amount);
        const discountPercent = discountAmount
          ? (discountAmount / normalAmount) * 100
          : 0;
        const discountedAmount = normalAmount - discountAmount;
        const taxAmount = (discountedAmount * Number(item.tax_percent)) / 100;
        const itemTotal = normalAmount - discountAmount + taxAmount;
        const fontFamily = getFontFamily(
          item?.secondary_unit
            ? item?.secondary_unit_title
            : item.primary_unit_title,
        );
        return (
          <PDFTableRow key={item.idx}>
            <PDFInvoiceTableCell flexBasis="6%">{i + 1}</PDFInvoiceTableCell>
            {user?.country?.code === "np" &&
              !invoiceSettings?.hideHsCodeOnInvoice && (
                <PDFInvoiceTableCell flexBasis="13%">
                  {item.hs_code}
                </PDFInvoiceTableCell>
              )}
            <PDFInvoiceTableCell textAlign="left" flexBasis="22%">
              {item.item_name}
            </PDFInvoiceTableCell>
            <PDFInvoiceTableCell flexBasis="15%">
              {Number(item.quantity)}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text style={{ fontFamily }}>
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCell>
            <PDFInvoiceTableCell textAlign="right">
              {currencyPositionFormatter(item.rate)}
            </PDFInvoiceTableCell>
            {showDiscountColumn && (
              <PDFInvoiceTableCell flexBasis="17%">
                {currencyPositionFormatter(discountAmount)}{" "}
                <PDFInvoiceTableSubcell>
                  ({Number(discountPercent.toFixed(2))}%)
                </PDFInvoiceTableSubcell>
              </PDFInvoiceTableCell>
            )}
            {/* <PDFInvoiceTableCell>
              {currencyPositionFormatter(taxAmount)}{" "}
              <PDFInvoiceTableSubcell>
                ({Number(item.tax_percent)}%)
              </PDFInvoiceTableSubcell>
            </PDFInvoiceTableCell> */}
            <PDFInvoiceTableCell textAlign="right" borderRightWidth={0}>
              {currencyPositionFormatter(itemTotal)}
            </PDFInvoiceTableCell>
          </PDFTableRow>
        );
      })}
    </PDFInvoiceTable>
  );
};
const InvoiceTableCompact = ({ billingItems, invoiceSettings, user }) => {
  const { currencyPositionFormatter } = useBridgeContext();
  const showDiscountColumn = billingItems?.some(
    (item) => Number(item.discount_amount) > 0,
  );
  return (
    <PDFInvoiceTable>
      <PDFTableRow>
        <PDFInvoiceTableHeadCompact flexBasis="6%">
          S.N
        </PDFInvoiceTableHeadCompact>
        {user?.country?.code === "np" &&
          !invoiceSettings?.hideHsCodeOnInvoice && (
            <PDFInvoiceTableHeadCompact flexBasis="12%">
              HS Code
            </PDFInvoiceTableHeadCompact>
          )}
        <PDFInvoiceTableHeadCompact textAlign="left" flexBasis="22%">
          Name
        </PDFInvoiceTableHeadCompact>
        <PDFInvoiceTableHeadCompact flexBasis="15%">
          Qty
        </PDFInvoiceTableHeadCompact>
        <PDFInvoiceTableHeadCompact textAlign="right">
          Rate
        </PDFInvoiceTableHeadCompact>
        {showDiscountColumn && (
          <PDFInvoiceTableHeadCompact flexBasis="17%">
            Discount
          </PDFInvoiceTableHeadCompact>
        )}
        {/* <PDFInvoiceTableHeadCompact backgroundColor={backgroundColor} color={color}>
          Tax
        </PDFInvoiceTableHeadCompact> */}
        <PDFInvoiceTableHeadCompact borderRightWidth={0} textAlign="right">
          Amount
        </PDFInvoiceTableHeadCompact>
      </PDFTableRow>
      {billingItems?.map((item, i) => {
        const normalAmount = Number(item.quantity) * Number(item.rate);
        const discountAmount = Number(item.discount_amount);
        const discountPercent = discountAmount
          ? (discountAmount / normalAmount) * 100
          : 0;
        const discountedAmount = normalAmount - discountAmount;
        const taxAmount = (discountedAmount * Number(item.tax_percent)) / 100;

        const itemTotal = normalAmount - discountAmount + taxAmount;
        const fontFamily = getFontFamily(
          item?.secondary_unit
            ? item?.secondary_unit_title
            : item.primary_unit_title,
        );
        return (
          <PDFTableRow key={item.idx}>
            <PDFInvoiceTableCellCompact flexBasis="6%">
              {i + 1}
            </PDFInvoiceTableCellCompact>
            {user?.country?.code === "np" &&
              !invoiceSettings?.hideHsCodeOnInvoice && (
                <PDFInvoiceTableCellCompact flexBasis="12%">
                  {item.hs_code}
                </PDFInvoiceTableCellCompact>
              )}
            <PDFInvoiceTableCellCompact textAlign="left" flexBasis="22%">
              {item.item_name}
            </PDFInvoiceTableCellCompact>
            <PDFInvoiceTableCellCompact flexBasis="15%">
              {Number(item.quantity)}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text style={{ fontFamily }}>
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCellCompact>
            <PDFInvoiceTableCellCompact textAlign="right">
              {currencyPositionFormatter(item.rate)}
            </PDFInvoiceTableCellCompact>
            {showDiscountColumn && (
              <PDFInvoiceTableCellCompact flexBasis="17%">
                {currencyPositionFormatter(discountAmount)}{" "}
                <PDFInvoiceTableSubcell>
                  ({Number(discountPercent.toFixed(2))}%)
                </PDFInvoiceTableSubcell>
              </PDFInvoiceTableCellCompact>
            )}
            {/* <PDFInvoiceTableCellCompact>
              {currencyPositionFormatter(taxAmount)}{" "}
              <PDFInvoiceTableSubcell>
                ({Number(item.tax_percent)}%)
              </PDFInvoiceTableSubcell>
            </PDFInvoiceTableCellCompact> */}
            <PDFInvoiceTableCellCompact textAlign="right" borderRightWidth={0}>
              {currencyPositionFormatter(itemTotal)}
            </PDFInvoiceTableCellCompact>
          </PDFTableRow>
        );
      })}
    </PDFInvoiceTable>
  );
};

const InvoiceTableThermal = ({
  billingItems,
  invoiceSettings,
  user,
  pageSize,
}) => {
  const { currencyPositionFormatter } = useBridgeContext();
  const { scale } = usePDFStyle();
  const charWidth = pageSize === "inch2" ? 6 : 8;
  return (
    <View>
      <View
        wrap={false}
        style={{
          display: "flex",
          flexDirection: "row",
          overflow: "hidden",
          borderBottom: "0.5px dashed black",
        }}
      >
        <PDFInvoiceTableHeadThermal flexBasis="35%" textAlign="left">
          Item
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="15%">
          Qty
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="25%" textAlign="right">
          Rate
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="25%" textAlign="right">
          Amount
        </PDFInvoiceTableHeadThermal>
      </View>

      {billingItems?.map((item) => {
        const normalAmount = Number(item.quantity) * Number(item.rate);
        const discountAmount = Number(item.discount_amount);
        const discountPercent = discountAmount
          ? (discountAmount / normalAmount) * 100
          : 0;
        const discountedAmount = normalAmount - discountAmount;
        const taxAmount = (discountedAmount * Number(item.tax_percent)) / 100;
        const itemTotal = normalAmount - discountAmount + taxAmount;
        const fontFamily = getFontFamily(
          item?.secondary_unit
            ? item?.secondary_unit_title
            : item.primary_unit_title,
        );
        return (
          <View
            wrap={false}
            key={item?.idx}
            style={{
              display: "flex",
              flexDirection: "row",
              overflow: "hidden",
              borderBottom: "0.5px dashed black",
            }}
          >
            <PDFInvoiceTableCellThermal
              hasSubCell={discountAmount > 0 || item.hs_code}
              flexBasis="35%"
              textAlign="left"
            >
              <View
                style={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                <PDFBodyMdThermal>{item.item_name}</PDFBodyMdThermal>
                {discountAmount > 0 && (
                  <View
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "flex-start",
                      gap: 1 * scale,
                      flexWrap: "wrap",
                    }}
                  >
                    <Text
                      style={{
                        color: "black",
                        fontSize: 4 * scale,
                      }}
                    >
                      Discount:
                    </Text>

                    <PDFInvoiceTableSubcellThermal>
                      {discountAmount} ({Number(discountPercent.toFixed(2))}%)
                    </PDFInvoiceTableSubcellThermal>
                  </View>
                )}
                {user?.country?.code === "np" &&
                  !invoiceSettings?.hideHsCodeOnInvoice &&
                  item.hs_code && (
                    <View
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        gap: 1 * scale,
                        flexWrap: "wrap",
                      }}
                    >
                      <Text
                        style={{
                          color: "black",
                          fontSize: 4 * scale,
                        }}
                      >
                        HS Code:
                      </Text>

                      <PDFInvoiceTableSubcellThermal>
                        {item.hs_code}
                      </PDFInvoiceTableSubcellThermal>
                    </View>
                  )}
              </View>
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="15%">
              {insertSpacesEvery(String(Number(item.quantity)), charWidth)}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text
                  style={{ color: "black", fontSize: 5.5 * scale, fontFamily }}
                >
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="25%" textAlign="right">
              {insertSpacesEvery(String(Number(item.rate)), charWidth)}{" "}
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="25%" textAlign="right">
              {insertSpacesEvery(
                String(Number(itemTotal.toFixed(2))),
                charWidth,
              )}
            </PDFInvoiceTableCellThermal>
          </View>
        );
      })}
    </View>
  );
};

const AmountDetailSection = ({ invoiceDetails }) => {
  const { numberToWordFormatter } = useBridgeContext();
  const { pdfStyle } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd>Amount in Words</PDFHeadingMd>
        <PDFBodySm>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
        </PDFBodySm>
      </View>
    </View>
  );
};

const AmountDetailSectionCompact = ({ invoiceDetails }) => {
  const { numberToWordFormatter } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd fontSize={7 * scale}>Amount in Words</PDFHeadingMd>
        <PDFBodySmCompact>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
        </PDFBodySmCompact>
      </View>
    </View>
  );
};

const AmountDetailSectionThermal = ({ invoiceDetails }) => {
  const { numberToWordFormatter } = useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  return (
    <View style={{ ...pdfStyle.flexRow, gap: 1 * scale, flexWrap: "wrap" }}>
      <PDFHeadingMd fontSize={6 * scale} color="black">
        Amount in Words:{" "}
      </PDFHeadingMd>
      <PDFBodyMdThermal>
        {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
      </PDFBodyMdThermal>
    </View>
  );
};

const RemarksSection = ({ invoiceDetails }) => {
  const { pdfStyle } = usePDFStyle();
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>Remarks</PDFHeadingMd>
      <PDFBodySm>{invoiceDetails.note}</PDFBodySm>
    </View>
  );
};
const RemarksSectionCompact = ({ invoiceDetails }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd fontSize={7 * scale}>Remarks</PDFHeadingMd>
      <PDFBodySmCompact>{invoiceDetails.note}</PDFBodySmCompact>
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
const TermsSectionCompact = ({ invoiceSettings }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (
    !invoiceSettings?.termsAndConditions ||
    !invoiceSettings?.showTermsAndConditionOnInvoice
  )
    return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd fontSize={7 * scale}>Terms &amp; Conditions</PDFHeadingMd>
      <PDFBodySmCompact>{invoiceSettings.termsAndConditions}</PDFBodySmCompact>
    </View>
  );
};

const TermsSectionThermal = ({ invoiceSettings }) => {
  const { scale } = usePDFStyle();
  if (
    !invoiceSettings?.termsAndConditions ||
    !invoiceSettings?.showTermsAndConditionOnInvoice
  )
    return null;
  return (
    <View style={{ display: "flex", flexDirection: "column", gap: 5 * scale }}>
      <PDFBodyMdThermal>{invoiceSettings.termsAndConditions}</PDFBodyMdThermal>
      <DottedLine />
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

const BankDetailSectionCompact = ({ accountDetail, invoiceSettings }) => {
  const { pdfStyle, scale } = usePDFStyle();
  if (!accountDetail) return null;
  if (
    accountDetail?.account_type === "cash" ||
    !invoiceSettings.showBankAccountOnInvoice
  )
    return null;
  return (
    <View style={pdfStyle.flexCol}>
      <PDFHeadingMd fontSize={7 * scale}>
        {accountDetail?.account_type === "wallet" ? "Wallet" : "Bank"} Details
      </PDFHeadingMd>
      <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {accountDetail?.account_type === "wallet"
            ? "Wallet Type"
            : "Bank Name"}
          :
        </PDFBodySmCompact>
        <PDFBodyNormalCompact>
          {accountDetail?.account_name}
        </PDFBodyNormalCompact>
      </View>
      <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {accountDetail?.account_type === "wallet" ? "Wallet" : "Account"}{" "}
          Name:
        </PDFBodySmCompact>
        <PDFBodyNormalCompact>
          {accountDetail?.account_holder}
        </PDFBodyNormalCompact>
      </View>
      <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {accountDetail?.account_type === "wallet"
            ? "Wallet ID"
            : "Account Number"}
          :
        </PDFBodySmCompact>
        <PDFBodyNormalCompact>{accountDetail?.account_id}</PDFBodyNormalCompact>
      </View>
    </View>
  );
};

const BillingDetailSection = ({ invoiceDetails }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const isQuotation = invoiceDetails?.type === "estimate";
  const amountDueStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
    borderTop: "1px dotted #C3C3C3",
    borderBottom: "1px dotted #C3C3C3",
    paddingTop: 4,
    paddingBottom: 4,
  };

  const { currencyPositionFormatter } = useBridgeContext();
  const additionalCharges = invoiceDetails?.details.meta.additional_charges;

  const totalCharges = additionalCharges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0,
  );

  const roundOff = Number(invoiceDetails?.details.round_off);
  const receivedAmount = Number(invoiceDetails?.used_amount);
  const subtotal = Number(invoiceDetails?.billing_total);
  const discountAmount = Number(invoiceDetails?.details.discount_amount);

  const discountPercent = discountAmount
    ? (discountAmount / subtotal) * 100
    : 0;
  const discountedAmount = subtotal - discountAmount;
  const taxAmount =
    discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
  const totalAmount = Number(invoiceDetails?.total_amount);
  const amountDue = totalAmount - receivedAmount;

  return (
    <View style={{ ...pdfStyle.flexCol, rowGap: 6 * scale }}>
      {invoiceDetails?.billing_total > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>Sub Total:</PDFBodySm>
          <PDFBodyNormal>{currencyPositionFormatter(subtotal)}</PDFBodyNormal>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            Discount ({Number(discountPercent.toFixed(2))}%):
          </PDFBodySm>
          <PDFBodyNormal>
            {currencyPositionFormatter(invoiceDetails?.details.discount_amount)}
          </PDFBodyNormal>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            Tax ({Number(invoiceDetails?.details.tax_percent)}%):
          </PDFBodySm>
          <PDFBodyNormal>{currencyPositionFormatter(taxAmount)}</PDFBodyNormal>
        </View>
      )}
      {additionalCharges?.map((charge, i) => (
        <View
          key={i}
          style={{
            ...pdfStyle.flexRow,
            ...pdfStyle.justifyBetween,
            alignItems: "flex-start",
          }}
        >
          <View style={{ minWidth: "90px", maxWidth: "120px" }}>
            <PDFBodySm>{charge.title}</PDFBodySm>
          </View>

          <PDFBodyNormal>
            {currencyPositionFormatter(charge.charge)}
          </PDFBodyNormal>
        </View>
      ))}

      {Math.abs(roundOff) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            Round Off {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySm>
          <PDFBodyNormal>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyNormal>
        </View>
      )}

      <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
        <PDFBodySm>Total Amount:</PDFBodySm>
        <PDFBodyNormal>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
          )}
        </PDFBodyNormal>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            {INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:
          </PDFBodySm>
          <PDFBodyNormal>
            {currencyPositionFormatter(receivedAmount)}
          </PDFBodyNormal>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={amountDueStyle}>
          <PDFHeadingXL>Amount Due:</PDFHeadingXL>
          <PDFHeadingXL>{currencyPositionFormatter(amountDue)}</PDFHeadingXL>
        </View>
      )}
    </View>
  );
};

const BillingDetailSectionCompact = ({ invoiceDetails }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const isQuotation = invoiceDetails?.type === "estimate";
  const amountDueStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
  };

  const { currencyPositionFormatter } = useBridgeContext();
  const additionalCharges = invoiceDetails?.details.meta.additional_charges;

  const totalCharges = additionalCharges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0,
  );

  const roundOff = Number(invoiceDetails?.details.round_off);
  const receivedAmount = Number(invoiceDetails?.used_amount);
  const subtotal = Number(invoiceDetails?.billing_total);
  const discountAmount = Number(invoiceDetails?.details.discount_amount);
  const discountedAmount = subtotal - discountAmount;
  const discountPercent = discountAmount
    ? (discountAmount / subtotal) * 100
    : 0;
  const taxAmount =
    discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
  const totalAmount = Number(invoiceDetails?.total_amount);
  const amountDue = totalAmount - receivedAmount;
  return (
    <View style={{ ...pdfStyle.flexCol, rowGap: 5 * scale }}>
      {invoiceDetails?.billing_total > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>Sub Total:</PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(subtotal)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            Discount ({Number(discountPercent.toFixed(2))}%):
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(invoiceDetails?.details.discount_amount)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            Tax ({Number(invoiceDetails?.details.tax_percent)}%):
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(taxAmount)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {additionalCharges?.map((charge, i) => (
        <View
          key={i}
          style={{
            ...pdfStyle.flexRow,
            ...pdfStyle.justifyBetween,
            alignItems: "flex-start",
          }}
        >
          <View style={{ minWidth: "90px", maxWidth: "120px" }}>
            <PDFBodySmCompact>{charge.title}</PDFBodySmCompact>
          </View>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(charge.charge)}
          </PDFBodyNormalCompact>
        </View>
      ))}
      {Math.abs(roundOff) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            Round Off {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyNormalCompact>
        </View>
      )}

      <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
        <PDFBodySmCompact>Total Amount:</PDFBodySmCompact>
        <PDFBodyNormalCompact>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
          )}
        </PDFBodyNormalCompact>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            {INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(receivedAmount)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={amountDueStyle}>
          <PDFBodyMd>Amount Due:</PDFBodyMd>
          <PDFBodyMd>{currencyPositionFormatter(amountDue)}</PDFBodyMd>
        </View>
      )}
    </View>
  );
};

const BillingDetailSectionThermal = ({ invoiceDetails }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const isQuotation = invoiceDetails?.type === "estimate";
  const amountDueStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
  };

  const { currencyPositionFormatter } = useBridgeContext();
  const additionalCharges = invoiceDetails?.details.meta.additional_charges;

  const totalCharges = additionalCharges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0,
  );

  const roundOff = Number(invoiceDetails?.details.round_off);
  const receivedAmount = Number(invoiceDetails?.used_amount);
  const subtotal = Number(invoiceDetails?.billing_total);
  const discountAmount = Number(invoiceDetails?.details.discount_amount);
  const discountedAmount = subtotal - discountAmount;
  const discountPercent = discountAmount
    ? (discountAmount / subtotal) * 100
    : 0;
  const taxAmount =
    discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
  const totalAmount = Number(invoiceDetails?.total_amount);
  const amountDue = totalAmount - receivedAmount;
  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        rowGap: 3 * scale,
        marginTop: 5 * scale,
      }}
    >
      {invoiceDetails?.billing_total > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>Sub Total:</PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(subtotal)}
          </PDFBodyMdThermal>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            Discount ({Number(discountPercent.toFixed(2))}%):
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(invoiceDetails?.details.discount_amount)}
          </PDFBodyMdThermal>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            Tax ({Number(invoiceDetails?.details.tax_percent)}%):
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(taxAmount)}
          </PDFBodyMdThermal>
        </View>
      )}
      {additionalCharges?.map((charge, i) => (
        <View
          key={i}
          style={{
            ...pdfStyle.flexRow,
            ...pdfStyle.justifyBetween,
            alignItems: "flex-start",
          }}
        >
          <View style={{ minWidth: "90px", maxWidth: "120px" }}>
            <PDFBodySmThermal>{charge.title}:</PDFBodySmThermal>
          </View>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(charge.charge)}
          </PDFBodyMdThermal>
        </View>
      ))}
      {Math.abs(roundOff) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            Round Off {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyMdThermal>
        </View>
      )}

      <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
        <PDFBodySmThermal>Total Amount:</PDFBodySmThermal>
        <PDFBodyMdThermal>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
          )}
        </PDFBodyMdThermal>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            {INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(receivedAmount)}
          </PDFBodyMdThermal>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={amountDueStyle}>
          <PDFHeadingLgThermal fontSize={6 * scale}>
            Amount Due:
          </PDFHeadingLgThermal>
          <PDFHeadingLgThermal fontSize={6 * scale}>
            {currencyPositionFormatter(amountDue)}
          </PDFHeadingLgThermal>
        </View>
      )}
    </View>
  );
};

const SignatureSection = () => {
  const { business, invoiceSettings } = useBridgeContext();
  const { pdfStyle } = usePDFStyle();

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

const SignatureSectionThermal = () => {
  const { business, invoiceSettings } = useBridgeContext();
  const { pdfStyle } = usePDFStyle();

  if (!invoiceSettings?.showSignatureOnInvoice) return null;

  return (
    <View
      style={{
        ...pdfStyle.flexCol,
        alignItems: "center",
        marginTop: 8,
        alignSelf: "flex-end",
      }}
    >
      <View style={pdfStyle.thermalSignature}>
        {business?.signature && (
          <Image
            alt="business signature"
            style={pdfStyle.thermalSignature}
            src={business.signature}
          />
        )}
      </View>
      <PDFBodyMdThermal>Authorized Signature</PDFBodyMdThermal>
    </View>
  );
};
const INVOICE_PDF_TYPE_TITLE = {
  sale: "SALES INVOICE",
  "sale-return": "SALES RETURN",
  estimate: "QUOTATION",
  purchase: "PURCHASE BILL",
  "purchase-return": "PURCHASE RETURN",
  "payment-in": "PAYMENT RECEIPT",
  "payment-out": "PAYMENT OUT",
};
const BALANCE_LABEL_MAPPINGS = {
  [PARTY_STATUS.give]: "To Give",
  [PARTY_STATUS.receive]: "To Receive",
};
const BALANCE_LABEL_MAPPINGS_THERMAL = {
  [PARTY_STATUS.give]: "Net Payable",
  [PARTY_STATUS.receive]: "Net Receivable",
  [PARTY_STATUS.settled]: "Net Receivable",
};

const PARTY_NAME_LABEL_MAPPINGS = {
  "payment-in": "Received From:",
  "payment-out": "Paid To:",
  sale: "Party:",
  "sale-return": "Party:",
  estimate: "Party:",
  purchase: "Party:",
  "purchase-return": "Party:",
};

const TOTAL_AMOUNT_LABEL_MAPPINGS = {
  "payment-in": "Received Amount",
  "payment-out": "Paid Amount",
  sale: "Total Amount",
  "sale-return": "Total Amount",
  estimate: "Total Amount",
  purchase: "Total Amount",
  "purchase-return": "Total Amount",
};

const INVOICE_TYPE_NUMBER_PRINT = {
  sale: "Invoice No:",
  "sale-return": "Return No:",
  estimate: "Voucher No:",
  purchase: "Bill No:",
  "purchase-return": "Return No:",
  "payment-in": "Voucher No:",
  "payment-out": "Voucher No:",
};

const StandardPreviewInvoicePdf = ({
  user,
  invoiceSettings,
  invoiceDetails,
  accountDetail,
  isLoading,
}) => {
  const { business } = useBridgeContext();
  const { pdfStyle, pageSize, scale } = usePDFStyle();
  const styleColor = invoiceSettings?.defaultInvoiceStyle.color || "#3ab98d";

  if (isLoading) return <Document></Document>;

  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <PDFHeaderSection />
        <PDFTitle>{INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]}</PDFTitle>
        <InvoiceDetailsection
          type="standard"
          invoiceDetails={invoiceDetails}
          invoiceSettings={invoiceSettings}
        />
        {invoiceDetails?.items.length > 0 ? (
          <InvoiceTable
            billingItems={invoiceDetails?.items}
            styleColor={styleColor}
            invoiceSettings={invoiceSettings}
            user={user}
          />
        ) : (
          <View style={{ height: 2.5, backgroundColor: styleColor }} />
        )}
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View
            style={{ ...pdfStyle.flexCol, gap: 18.5 * scale, height: "100%" }}
          >
            <AmountDetailSection invoiceDetails={invoiceDetails} />
            <RemarksSection invoiceDetails={invoiceDetails} />
            <TermsSection invoiceSettings={invoiceSettings} />
            <BankDetailSection
              accountDetail={accountDetail}
              invoiceSettings={invoiceSettings}
            />
          </View>

          <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
            <BillingDetailSection invoiceDetails={invoiceDetails} />
          </View>
        </View>
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View>
            {business.bankQr && invoiceSettings.showBankQrOnInvoice ? (
              <View style={pdfStyle.flexCol}>
                <PDFHeadingMd>Scan QR for Payment</PDFHeadingMd>
                <Image
                  alt="QR scan"
                  style={pdfStyle.qr}
                  src={business.bankQr}
                />
              </View>
            ) : invoiceDetails?.type === "sale" &&
              invoiceDetails?.details.tax_percent !== null ? null : (
              <View style={pdfStyle.qr}></View>
            )}
            {invoiceDetails?.type === "sale" &&
              invoiceDetails?.details.tax_percent !== null && (
                <Text
                  style={{
                    fontWeight: 400,
                    color: "#211f26",
                    fontSize: 8 * scale,
                    fontFamily: "Inter",
                    fontStyle: "italic",
                    marginTop: 18.5 * scale,
                  }}
                >
                  *Proforma Invoice
                </Text>
              )}
          </View>

          <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
            <SignatureSection />
          </View>
        </View>
      </Page>
    </Document>
  );
};

const CompactPreviewInvoicePdf = ({
  invoiceSettings,
  user,
  invoiceDetails,
  accountDetail,
  isLoading,
}) => {
  const { business } = useBridgeContext();
  const { pdfStyle, pageSize, scale } = usePDFStyle();

  if (isLoading) return <Document></Document>;
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.compactPage}>
        <PDFCompactHeaderSection />
        <PDFTitle fontSize={10 * scale}>
          {INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]}
        </PDFTitle>
        <InvoiceDetailsection
          type="compact"
          invoiceDetails={invoiceDetails}
          invoiceSettings={invoiceSettings}
        />
        {invoiceDetails?.items.length > 0 ? (
          <InvoiceTableCompact
            billingItems={invoiceDetails?.items}
            invoiceSettings={invoiceSettings}
            user={user}
          />
        ) : (
          <View style={{ height: 2.5, backgroundColor: "#3AB98D" }} />
        )}

        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View
            style={{ ...pdfStyle.flexCol, gap: 10.5 * scale, height: "100%" }}
          >
            <AmountDetailSectionCompact invoiceDetails={invoiceDetails} />
            <RemarksSectionCompact invoiceDetails={invoiceDetails} />
            <TermsSectionCompact invoiceSettings={invoiceSettings} />
            <BankDetailSectionCompact
              accountDetail={accountDetail}
              invoiceSettings={invoiceSettings}
            />

            {business.bankQr && invoiceSettings.showBankQrOnInvoice && (
              <View style={pdfStyle.flexCol}>
                <PDFHeadingMd>Scan QR for Payment</PDFHeadingMd>
                <Image
                  alt="QR scan"
                  style={pdfStyle.qr}
                  src={business.bankQr}
                />
              </View>
            )}
            {invoiceDetails?.type === "sale" &&
              invoiceDetails?.details.tax_percent !== null && (
                <Text
                  style={{
                    fontWeight: 400,
                    color: "#211f26",
                    fontSize: 7 * scale,
                    fontFamily: "Inter",
                    fontStyle: "italic",
                  }}
                >
                  *Proforma Invoice
                </Text>
              )}
          </View>
          <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
            <BillingDetailSectionCompact invoiceDetails={invoiceDetails} />
            <SignatureSection />
          </View>
        </View>
      </Page>
    </Document>
  );
};

const ThermalPreviewInvoicePdf = ({
  user,
  invoiceSettings,
  invoiceDetails,
  isLoading,
}) => {
  const { pdfStyle, pageSize, scale } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  if (isLoading) return <Document></Document>;
  const pdfPageSize =
    pageSize === "inch2"
      ? {
          width: "140",
        }
      : "A7";

  return (
    <Document>
      <Page size={pdfPageSize} style={pdfStyle.thermalPage} wrap={false}>
        <PDFThermalHeaderSection />
        <PDFTitle fontSize={6 * scale} color="black">
          {INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]}
        </PDFTitle>
        <DottedLine />
        <InvoiceDetailsectionThermal
          invoiceDetails={invoiceDetails}
          invoiceSettings={invoiceSettings}
        />

        <DottedLine />
        {invoiceDetails?.items.length > 0 &&
          invoiceDetails?.type !== "payment-in" &&
          invoiceDetails?.type !== "payment-out" && (
            <InvoiceTableThermal
              billingItems={invoiceDetails?.items}
              invoiceSettings={invoiceSettings}
              user={user}
              pageSize={pageSize}
            />
          )}
        {invoiceDetails?.type === "payment-in" ||
        invoiceDetails?.type === "payment-out" ? (
          <View
            style={{
              ...pdfStyle.flexRow,
              ...pdfStyle.justifyBetween,
            }}
          >
            <PDFHeadingLgThermal fontSize={6 * scale}>
              {TOTAL_AMOUNT_LABEL_MAPPINGS[invoiceDetails?.type]}:
            </PDFHeadingLgThermal>
            <PDFHeadingLgThermal fontSize={6 * scale}>
              {currencyPositionFormatter(invoiceDetails?.total_amount ?? 0)}
            </PDFHeadingLgThermal>
          </View>
        ) : (
          <View style={{ ...pdfStyle.flexCol, gap: 5 * scale }}>
            <BillingDetailSectionThermal invoiceDetails={invoiceDetails} />
          </View>
        )}

        <DottedLine />

        <AmountDetailSectionThermal invoiceDetails={invoiceDetails} />
        <DottedLine />
        <TermsSectionThermal invoiceSettings={invoiceSettings} />

        <View
          style={{
            ...pdfStyle.justifyBetween,
            alignItems: "flex-end",
            justifyContent: "flex-end",
          }}
        >
          <SignatureSectionThermal />
        </View>
      </Page>
    </Document>
  );
};

function useStaffPermissionCheckInPdf(permission) {
  const { permissions } = useBridgeContext();

  if (typeof permission === "string") {
    return permissions?.includes(permission);
  } else if (Array.isArray(permission)) {
    return permission.some((p) => permissions?.includes(p));
  }
}

export {
  StandardPreviewInvoicePdf,
  CompactPreviewInvoicePdf,
  useStaffPermissionCheckInPdf,
  ThermalPreviewInvoicePdf,
  INVOICE_PDF_TYPE_TITLE,
  INVOICE_TYPE_NUMBER_PRINT,
  PARTY_NAME_LABEL_MAPPINGS,
  BALANCE_LABEL_MAPPINGS_THERMAL,
  TOTAL_AMOUNT_LABEL_MAPPINGS,
};

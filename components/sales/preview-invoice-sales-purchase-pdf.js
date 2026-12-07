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
  insertSpacesEvery,
  toPdfImageSrc,
} from "@/components/pdf-components";
// a PDF cannot truncate with an ellipsis or show a name on hover, so long tax
// rate names are cut to fit the tax column
import {
  capitalize,
  getShippingDetailLines,
  PRINTED_TAX_NAME_MAX_LENGTH,
  truncateText,
  getTransactionTaxLabel,
} from "@/utils";
import {
  getSavedBillingItemTotals,
  sumSavedBillingItemTotals,
} from "./invoice-form-utils";
import {
  INVOICE_TYPE_AMOUNT,
  INVOICE_TYPE_DATE,
  INVOICE_TYPE_TITLE_CASH,
} from "./create-edit-invoice-form";
import { getPartyStatus } from "@/features/parties/utils";
import { PARTY_STATUS } from "@/features/parties/constants";
import { countries } from "@/config/region";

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
        paddingRight: 4 * scale,
      }}
    >
      <View style={{ flexShrink: 0, maxWidth: "55%", paddingRight: 3 * scale }}>
        <PDFBodySmCompact>{label}</PDFBodySmCompact>
      </View>
      <View style={{ flex: 1 }}>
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
  const { t, dateFormatter, nepaliDateFormatter, adDateFormatter, country } =
    useBridgeContext();
  const { pdfStyle, scale } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceLabel = t(BALANCE_LABEL_MAPPINGS[partyStatus]);
  const isQuotation = invoiceDetails?.type === "estimate";
  // Nothing is paid on a delivery note, so it carries no payment mode row.
  const isDeliveryNote = invoiceDetails?.type === "delivery-note";

  const isPermissionViewParty = useStaffPermissionCheckInPdf(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const isPaymentCredit = !isQuotation
    ? Number(invoiceDetails?.used_amount) === 0
    : false;

  const showPaymentMode =
    !isDeliveryNote && !isOrderWithoutAdvance(invoiceDetails);

  // A delivery note is a handover document, not a bill, so it leaves out the
  // party's tax number and balance.
  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice &&
    isPermissionViewParty &&
    !isDeliveryNote;

  const showBothEnglishAndNepaliDateOnInvoice =
    invoiceSettings?.showBothEnglishAndNepaliDateOnInvoice ?? false;

  return (
    <>
      {type === "standard" && (
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View style={pdfStyle.paymentDetailCol}>
            <InfoText
              label={`${t("party")}:`}
              value={
                capitalize(invoiceDetails?.party_details.name) ||
                t(INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type])
              }
            />
            <InfoText
              label={`${t("phoneNo")}:`}
              value={invoiceDetails?.party_details?.phone_number}
            />
            <InfoText
              label={`${t("address")}:`}
              value={invoiceDetails?.party_details?.address}
            />
            {!isDeliveryNote && (
              <InfoText
                label={`${t(country.reportPanNumberTerm)}:`}
                value={invoiceDetails?.party_details?.pan_number}
              />
            )}
            {showPartyBalanceOnInvoice && (
              <InfoText
                label={`${t("balance")}:`}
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
              label={`${t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type])}:`}
              value={invoiceDetails?.manual_number || invoiceDetails?.number}
            />
            <InfoText
              label={`${t(INVOICE_TYPE_DATE[invoiceDetails?.type])}:`}
              value={
                invoiceDetails?.date
                  ? showBothEnglishAndNepaliDateOnInvoice
                    ? adDateFormatter(new Date(invoiceDetails.date))
                    : dateFormatter(new Date(invoiceDetails.date))
                  : null
              }
            />
            {showBothEnglishAndNepaliDateOnInvoice && (
              <InfoText
                label={`${t("miti")}:`}
                value={
                  invoiceDetails?.date
                    ? nepaliDateFormatter(new Date(invoiceDetails.date))
                    : null
                }
              />
            )}
            {showPaymentMode && (
              <InfoText
                label={`${t("paymentMode")}:`}
                value={
                  isPaymentCredit
                    ? t("credit")
                    : invoiceDetails?.from_account_name
                }
              />
            )}
            <InfoText
              label={`${t(isQuotation ? "validUpto" : "dueDate")}:`}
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
            label={`${t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type])}:`}
            value={invoiceDetails?.manual_number || invoiceDetails?.number}
          />
          <InfoTextCompact
            label={`${t(INVOICE_TYPE_DATE[invoiceDetails?.type])}:`}
            value={
              invoiceDetails?.date
                ? showBothEnglishAndNepaliDateOnInvoice
                  ? adDateFormatter(new Date(invoiceDetails.date))
                  : dateFormatter(new Date(invoiceDetails.date))
                : null
            }
          />
          {showBothEnglishAndNepaliDateOnInvoice && (
            <InfoTextCompact
              label={`${t("miti")}:`}
              value={
                invoiceDetails?.date
                  ? nepaliDateFormatter(new Date(invoiceDetails.date))
                  : null
              }
            />
          )}
          {showPaymentMode && (
            <InfoTextCompact
              label={`${t("paymentMode")}:`}
              value={
                isPaymentCredit
                  ? t("credit")
                  : invoiceDetails?.from_account_name
              }
            />
          )}
          <InfoTextCompact
            label={`${t(isQuotation ? "validUpto" : "dueDate")}:`}
            value={
              invoiceDetails?.due_date
                ? dateFormatter(new Date(invoiceDetails.due_date))
                : null
            }
          />
          <InfoTextCompact
            label={`${t("party")}:`}
            value={
              invoiceDetails?.party_details?.name ||
              t(INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type])
            }
          />
          <InfoTextCompact
            label={`${t("phoneNo")}:`}
            value={invoiceDetails?.party_details?.phone_number}
          />
          <InfoTextCompact
            label={`${t("address")}:`}
            value={invoiceDetails?.party_details?.address}
          />

          {!isDeliveryNote && (
            <InfoTextCompact
              label={`${t(country.reportPanNumberTerm)}:`}
              value={invoiceDetails?.party_details?.pan_number}
            />
          )}
          {showPartyBalanceOnInvoice && (
            <InfoTextCompact
              label={`${t("balance")}:`}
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
  const { pdfStyle, scale } = usePDFStyle();
  const {
    t,
    country,
    currencyPositionFormatter,
    dateFormatter,
    nepaliDateFormatter,
    adDateFormatter,
  } = useBridgeContext();
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceLabel = t(BALANCE_LABEL_MAPPINGS_THERMAL[partyStatus]) + ":";
  const isQuotation = invoiceDetails?.type === "estimate";

  const isPermissionViewParty = useStaffPermissionCheckInPdf(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice && isPermissionViewParty;

  const isPaymentCredit = !isQuotation
    ? Number(invoiceDetails?.used_amount) === 0
    : false;

  const showBothEnglishAndNepaliDateOnInvoice =
    invoiceSettings?.showBothEnglishAndNepaliDateOnInvoice ?? false;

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
        label={`${t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type])}:`}
        value={invoiceDetails?.manual_number || invoiceDetails?.number}
      />
      <InfoTextThermal
        label={`${t(INVOICE_TYPE_DATE[invoiceDetails?.type])}:`}
        value={
          invoiceDetails?.date
            ? showBothEnglishAndNepaliDateOnInvoice
              ? adDateFormatter(new Date(invoiceDetails.date))
              : dateFormatter(new Date(invoiceDetails.date))
            : null
        }
      />

      {showBothEnglishAndNepaliDateOnInvoice && (
        <InfoTextThermal
          label={`${t("miti")}:`}
          value={
            invoiceDetails?.date
              ? nepaliDateFormatter(new Date(invoiceDetails.date))
              : null
          }
        />
      )}

      <InfoTextThermal
        label={`${isQuotation ? t("validUpto") : t("dueDate")}:`}
        value={
          invoiceDetails?.due_date
            ? dateFormatter(new Date(invoiceDetails.due_date))
            : null
        }
      />

      {!isOrderWithoutAdvance(invoiceDetails) && (
        <InfoTextThermal
          label={`${t("paymentMode")}:`}
          value={
            isPaymentCredit ? t("credit") : invoiceDetails?.from_account_name
          }
        />
      )}

      <DottedLine />

      <InfoTextThermal
        label={`${t(PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type])}:`}
        value={
          capitalize(invoiceDetails?.party_details.name) ||
          t(INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type])
        }
      />
      <InfoTextThermal
        label={`${t("address")}:`}
        value={invoiceDetails?.party_details?.address}
      />
      <InfoTextThermal
        label={`${t("phoneNo")}:`}
        value={invoiceDetails?.party_details?.phone_number}
      />

      <InfoTextThermal
        label={`${t(country.reportPanNumberTerm)}:`}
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

// `hideAmounts` renders the goods-only variant used by delivery notes: no rate,
// discount, tax or amount columns, since a delivery note records what was handed over.
const InvoiceTable = ({
  billingItems,
  styleColor,
  invoiceSettings,
  user,
  hideAmounts = false,
}) => {
  const {
    t,
    currencyPositionFormatter,
    quantityFormatter,
    numberFormatter,
    decimalFormatter,
    country,
  } = useBridgeContext();
  const backgroundColor = styleColor;
  const showHSCodeColumn =
    !invoiceSettings?.hideHsCodeOnInvoice && country.showHSCode;
  const billingItemRows = (billingItems ?? []).map(getSavedBillingItemTotals);
  const showDiscountColumn =
    !hideAmounts && billingItemRows.some((row) => row.discountAmount > 0);
  const showTaxColumn =
    // an item taxed at 0% still shows its tax, so the column shows for it too
    !hideAmounts && billingItemRows.some((row) => row.hasTax);
  // the per row discount and tax are summed up under their columns
  const showSubTotalRow = showDiscountColumn || showTaxColumn;
  const subTotal = sumSavedBillingItemTotals(billingItemRows);

  return (
    <PDFInvoiceTable>
      <PDFTableRow>
        <PDFInvoiceTableHead backgroundColor={backgroundColor} flexBasis="6%">
          {t("sn")}
        </PDFInvoiceTableHead>
        {showHSCodeColumn && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            flexBasis="13%"
          >
            {t("HSCode")}
          </PDFInvoiceTableHead>
        )}
        <PDFInvoiceTableHead
          backgroundColor={backgroundColor}
          textAlign="left"
          flexBasis={hideAmounts ? "60%" : "22%"}
        >
          {t("name")}
        </PDFInvoiceTableHead>
        <PDFInvoiceTableHead
          backgroundColor={backgroundColor}
          flexBasis="15%"
          textAlign={hideAmounts ? "right" : "center"}
          borderRightWidth={hideAmounts ? 0 : 1}
        >
          {t(hideAmounts ? "quantity" : "qty")}
        </PDFInvoiceTableHead>
        {!hideAmounts && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            textAlign="right"
          >
            {t("rate")}
          </PDFInvoiceTableHead>
        )}
        {showDiscountColumn && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            textAlign="right"
          >
            {t("discount")}
          </PDFInvoiceTableHead>
        )}
        {showTaxColumn && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            textAlign="right"
          >
            {t("tax")}
          </PDFInvoiceTableHead>
        )}
        {!hideAmounts && (
          <PDFInvoiceTableHead
            backgroundColor={backgroundColor}
            borderRightWidth={0}
            textAlign="right"
          >
            {t("amount")}
          </PDFInvoiceTableHead>
        )}
      </PDFTableRow>
      {billingItems?.map((item, i) => {
        const {
          discountAmount,
          discountPercent,
          hasTax,
          taxAmount,
          taxLabel,
          amount: itemTotal,
        } = billingItemRows[i];

        return (
          <PDFTableRow key={item.idx}>
            <PDFInvoiceTableCell flexBasis="6%">{i + 1}</PDFInvoiceTableCell>
            {showHSCodeColumn && (
              <PDFInvoiceTableCell flexBasis="13%">
                {item.hs_code ? item.hs_code.toString().split("") : "--"}
              </PDFInvoiceTableCell>
            )}
            <PDFInvoiceTableCell
              textAlign="left"
              flexBasis={hideAmounts ? "60%" : "22%"}
            >
              {item.item_name}
            </PDFInvoiceTableCell>
            <PDFInvoiceTableCell
              flexBasis="15%"
              textAlign={hideAmounts ? "right" : "center"}
              borderRightWidth={hideAmounts ? 0 : 1}
            >
              {quantityFormatter(item.quantity)}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text>
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCell>
            {!hideAmounts && (
              <PDFInvoiceTableCell textAlign="right">
                {currencyPositionFormatter(item.rate)}
              </PDFInvoiceTableCell>
            )}
            {showDiscountColumn && (
              <PDFInvoiceTableCell textAlign="right">
                {discountAmount > 0 ? (
                  <>
                    {currencyPositionFormatter(discountAmount)}
                    {"\n"}
                    <PDFInvoiceTableSubcell>
                      (
                      {numberFormatter(
                        decimalFormatter(Number(discountPercent.toFixed(2))),
                      )}
                      %)
                    </PDFInvoiceTableSubcell>
                  </>
                ) : (
                  "--"
                )}
              </PDFInvoiceTableCell>
            )}
            {showTaxColumn && (
              <PDFInvoiceTableCell textAlign="right">
                {hasTax ? (
                  <>
                    {currencyPositionFormatter(taxAmount)}
                    {"\n"}
                    <PDFInvoiceTableSubcell>
                      ({truncateText(taxLabel, PRINTED_TAX_NAME_MAX_LENGTH)})
                    </PDFInvoiceTableSubcell>
                  </>
                ) : (
                  "--"
                )}
              </PDFInvoiceTableCell>
            )}
            {!hideAmounts && (
              <PDFInvoiceTableCell textAlign="right" borderRightWidth={0}>
                {currencyPositionFormatter(itemTotal)}
              </PDFInvoiceTableCell>
            )}
          </PDFTableRow>
        );
      })}
      {showSubTotalRow && (
        <PDFTableRow>
          <PDFInvoiceTableCell flexBasis="6%" />
          {showHSCodeColumn && <PDFInvoiceTableCell flexBasis="13%" />}
          <PDFInvoiceTableCell
            textAlign="left"
            flexBasis="22%"
            fontWeight={600}
          >
            {t("subTotal")}
          </PDFInvoiceTableCell>
          <PDFInvoiceTableCell flexBasis="15%" />
          <PDFInvoiceTableCell />
          {showDiscountColumn && (
            <PDFInvoiceTableCell textAlign="right" fontWeight={600}>
              {currencyPositionFormatter(subTotal.discountAmount)}
            </PDFInvoiceTableCell>
          )}
          {showTaxColumn && (
            <PDFInvoiceTableCell textAlign="right" fontWeight={600}>
              {currencyPositionFormatter(subTotal.taxAmount)}
            </PDFInvoiceTableCell>
          )}
          <PDFInvoiceTableCell
            textAlign="right"
            borderRightWidth={0}
            fontWeight={600}
          >
            {currencyPositionFormatter(subTotal.amount)}
          </PDFInvoiceTableCell>
        </PDFTableRow>
      )}
    </PDFInvoiceTable>
  );
};
const InvoiceTableCompact = ({
  billingItems,
  invoiceSettings,
  user,
  hideAmounts = false,
}) => {
  const {
    t,
    currencyPositionFormatter,
    quantityFormatter,
    numberFormatter,
    decimalFormatter,
    country,
  } = useBridgeContext();
  const showHSCodeColumn =
    !invoiceSettings?.hideHsCodeOnInvoice && country.showHSCode;
  const billingItemRows = (billingItems ?? []).map(getSavedBillingItemTotals);
  const showDiscountColumn =
    !hideAmounts && billingItemRows.some((row) => row.discountAmount > 0);
  const showTaxColumn =
    // an item taxed at 0% still shows its tax, so the column shows for it too
    !hideAmounts && billingItemRows.some((row) => row.hasTax);
  // the per row discount and tax are summed up under their columns
  const showSubTotalRow = showDiscountColumn || showTaxColumn;
  const subTotal = sumSavedBillingItemTotals(billingItemRows);

  return (
    <PDFInvoiceTable>
      <PDFTableRow>
        <PDFInvoiceTableHeadCompact flexBasis="6%">
          {t("sn")}
        </PDFInvoiceTableHeadCompact>
        {showHSCodeColumn && (
          <PDFInvoiceTableHeadCompact flexBasis="13%">
            {t("HSCode")}
          </PDFInvoiceTableHeadCompact>
        )}
        <PDFInvoiceTableHeadCompact
          textAlign="left"
          flexBasis={hideAmounts ? "60%" : "22%"}
        >
          {t("name")}
        </PDFInvoiceTableHeadCompact>
        <PDFInvoiceTableHeadCompact
          flexBasis="15%"
          textAlign={hideAmounts ? "right" : "center"}
          borderRightWidth={hideAmounts ? 0 : 1}
        >
          {t(hideAmounts ? "quantity" : "qty")}
        </PDFInvoiceTableHeadCompact>
        {!hideAmounts && (
          <PDFInvoiceTableHeadCompact textAlign="right">
            {t("rate")}
          </PDFInvoiceTableHeadCompact>
        )}
        {showDiscountColumn && (
          <PDFInvoiceTableHeadCompact textAlign="right">
            {t("discount")}
          </PDFInvoiceTableHeadCompact>
        )}
        {showTaxColumn && (
          <PDFInvoiceTableHeadCompact textAlign="right">
            {t("tax")}
          </PDFInvoiceTableHeadCompact>
        )}
        {!hideAmounts && (
          <PDFInvoiceTableHeadCompact borderRightWidth={0} textAlign="right">
            {t("amount")}
          </PDFInvoiceTableHeadCompact>
        )}
      </PDFTableRow>
      {billingItems?.map((item, i) => {
        const {
          discountAmount,
          discountPercent,
          hasTax,
          taxAmount,
          taxLabel,
          amount: itemTotal,
        } = billingItemRows[i];

        return (
          <PDFTableRow key={item.idx}>
            <PDFInvoiceTableCellCompact flexBasis="6%">
              {i + 1}
            </PDFInvoiceTableCellCompact>
            {showHSCodeColumn && (
              <PDFInvoiceTableCellCompact flexBasis="13%">
                {item.hs_code ? item.hs_code.toString().split("") : "--"}
              </PDFInvoiceTableCellCompact>
            )}
            <PDFInvoiceTableCellCompact
              textAlign="left"
              flexBasis={hideAmounts ? "60%" : "22%"}
            >
              {item.item_name}
            </PDFInvoiceTableCellCompact>
            <PDFInvoiceTableCellCompact
              flexBasis="15%"
              textAlign={hideAmounts ? "right" : "center"}
              borderRightWidth={hideAmounts ? 0 : 1}
            >
              {quantityFormatter(item.quantity)}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text>
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCellCompact>
            {!hideAmounts && (
              <PDFInvoiceTableCellCompact textAlign="right">
                {currencyPositionFormatter(item.rate)}
              </PDFInvoiceTableCellCompact>
            )}
            {showDiscountColumn && (
              <PDFInvoiceTableCellCompact textAlign="right">
                {discountAmount > 0 ? (
                  <>
                    {currencyPositionFormatter(discountAmount)}
                    {"\n"}
                    <PDFInvoiceTableSubcell>
                      (
                      {numberFormatter(
                        decimalFormatter(Number(discountPercent.toFixed(2))),
                      )}
                      %)
                    </PDFInvoiceTableSubcell>
                  </>
                ) : (
                  "--"
                )}
              </PDFInvoiceTableCellCompact>
            )}
            {showTaxColumn && (
              <PDFInvoiceTableCellCompact textAlign="right">
                {hasTax ? (
                  <>
                    {currencyPositionFormatter(taxAmount)}
                    {"\n"}
                    <PDFInvoiceTableSubcell>
                      ({truncateText(taxLabel, PRINTED_TAX_NAME_MAX_LENGTH)})
                    </PDFInvoiceTableSubcell>
                  </>
                ) : (
                  "--"
                )}
              </PDFInvoiceTableCellCompact>
            )}
            {!hideAmounts && (
              <PDFInvoiceTableCellCompact
                textAlign="right"
                borderRightWidth={0}
              >
                {currencyPositionFormatter(itemTotal)}
              </PDFInvoiceTableCellCompact>
            )}
          </PDFTableRow>
        );
      })}
      {showSubTotalRow && (
        <PDFTableRow>
          <PDFInvoiceTableCellCompact flexBasis="6%" />
          {showHSCodeColumn && <PDFInvoiceTableCellCompact flexBasis="13%" />}
          <PDFInvoiceTableCellCompact
            textAlign="left"
            flexBasis="22%"
            fontWeight={600}
          >
            {t("subTotal")}
          </PDFInvoiceTableCellCompact>
          <PDFInvoiceTableCellCompact flexBasis="15%" />
          <PDFInvoiceTableCellCompact />
          {showDiscountColumn && (
            <PDFInvoiceTableCellCompact textAlign="right" fontWeight={600}>
              {currencyPositionFormatter(subTotal.discountAmount)}
            </PDFInvoiceTableCellCompact>
          )}
          {showTaxColumn && (
            <PDFInvoiceTableCellCompact textAlign="right" fontWeight={600}>
              {currencyPositionFormatter(subTotal.taxAmount)}
            </PDFInvoiceTableCellCompact>
          )}
          <PDFInvoiceTableCellCompact
            textAlign="right"
            borderRightWidth={0}
            fontWeight={600}
          >
            {currencyPositionFormatter(subTotal.amount)}
          </PDFInvoiceTableCellCompact>
        </PDFTableRow>
      )}
    </PDFInvoiceTable>
  );
};

const InvoiceTableThermal = ({
  billingItems,
  invoiceSettings,
  user,
  pageSize,
}) => {
  const { t, numberFormatter, decimalFormatter, quantityFormatter } =
    useBridgeContext();
  const { scale, fontScale } = usePDFStyle();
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
          {t("items")}
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="15%">
          {t("qty")}
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="25%" textAlign="right">
          {t("rate")}
        </PDFInvoiceTableHeadThermal>
        <PDFInvoiceTableHeadThermal flexBasis="25%" textAlign="right">
          {t("amount")}
        </PDFInvoiceTableHeadThermal>
      </View>

      {billingItems?.map((item) => {
        const {
          discountAmount,
          discountPercent,
          hasTax,
          taxAmount,
          taxLabel,
          amount: itemTotal,
        } = getSavedBillingItemTotals(item);
        // the extra lines under the item name, in the printed receipt's order
        const subLines = [
          discountAmount > 0 && {
            label: `${t("discount")}(${numberFormatter(
              decimalFormatter(Number(discountPercent.toFixed(2))),
            )}%):`,
            value: numberFormatter(decimalFormatter(discountAmount)),
          },
          // an item taxed at 0% still prints its tax line
          hasTax && {
            label: `${t("tax")}(${truncateText(taxLabel, PRINTED_TAX_NAME_MAX_LENGTH)}):`,
            value: numberFormatter(
              decimalFormatter(Number(taxAmount.toFixed(2))),
            ),
          },
          !invoiceSettings?.hideHsCodeOnInvoice &&
            item.hs_code && {
              label: `${t("HSCode")}:`,
              value: item.hs_code,
            },
        ].filter(Boolean);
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
              hasSubCell={subLines.length > 0}
              flexBasis="35%"
              textAlign="left"
            >
              <View
                style={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                <PDFBodyMdThermal>{item.item_name}</PDFBodyMdThermal>
                {subLines.map(({ label, value }) => (
                  <View
                    key={label}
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
                        fontSize: 4 * fontScale,
                      }}
                    >
                      {label}
                    </Text>

                    <PDFInvoiceTableSubcellThermal>
                      {value}
                    </PDFInvoiceTableSubcellThermal>
                  </View>
                ))}
              </View>
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="15%">
              {quantityFormatter(
                insertSpacesEvery(String(Number(item.quantity))),
                charWidth,
              )}{" "}
              {invoiceSettings?.showItemUnitOnInvoice && (
                <Text style={{ color: "black", fontSize: 5.5 * fontScale }}>
                  {item?.secondary_unit
                    ? item?.secondary_unit_title
                    : item.primary_unit_title}
                </Text>
              )}
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="25%" textAlign="right">
              {insertSpacesEvery(
                String(numberFormatter(decimalFormatter(Number(item.rate)))),
                charWidth,
              )}{" "}
            </PDFInvoiceTableCellThermal>
            <PDFInvoiceTableCellThermal flexBasis="25%" textAlign="right">
              {insertSpacesEvery(
                String(
                  numberFormatter(
                    decimalFormatter(Number(itemTotal.toFixed(2))),
                  ),
                ),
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
  const { pdfStyle } = usePDFStyle();
  const { t, numberToWordFormatter } = useBridgeContext();

  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd>{t("amountInWords")}</PDFHeadingMd>
        <PDFBodySm>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
        </PDFBodySm>
      </View>
    </View>
  );
};

const AmountDetailSectionCompact = ({ invoiceDetails }) => {
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  const { t, numberToWordFormatter } = useBridgeContext();
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
        <PDFHeadingMd fontSize={7 * fontScale}>
          {t("amountInWords")}
        </PDFHeadingMd>
        <PDFBodySmCompact>
          {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
        </PDFBodySmCompact>
      </View>
    </View>
  );
};

const AmountDetailSectionThermal = ({ invoiceDetails }) => {
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  const { t, numberToWordFormatter } = useBridgeContext();
  return (
    <View style={{ ...pdfStyle.flexRow, gap: 1 * scale, flexWrap: "wrap" }}>
      <PDFHeadingMd fontSize={6 * fontScale} color="black">
        {t("amountInWords")}:{" "}
      </PDFHeadingMd>
      <PDFBodyMdThermal>
        {numberToWordFormatter(invoiceDetails?.total_amount ?? 0)}
      </PDFBodyMdThermal>
    </View>
  );
};

const RemarksSection = ({ invoiceDetails }) => {
  const { pdfStyle } = usePDFStyle();
  const { t } = useBridgeContext();
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>{t("remarks")}</PDFHeadingMd>
      <PDFBodySm>{invoiceDetails.note}</PDFBodySm>
    </View>
  );
};
const RemarksSectionCompact = ({ invoiceDetails }) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd fontSize={7 * fontScale}>{t("remarks")}</PDFHeadingMd>
      <PDFBodySmCompact>{invoiceDetails.note}</PDFBodySmCompact>
    </View>
  );
};

const TermsSection = ({ invoiceSettings }) => {
  const { pdfStyle } = usePDFStyle();
  const { t } = useBridgeContext();
  if (
    !invoiceSettings?.termsAndConditions ||
    !invoiceSettings?.showTermsAndConditionOnInvoice
  )
    return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd>{t("termsAndConditions")}</PDFHeadingMd>
      <PDFBodySm>{invoiceSettings.termsAndConditions}</PDFBodySm>
    </View>
  );
};
const TermsSectionCompact = ({ invoiceSettings }) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  if (
    !invoiceSettings?.termsAndConditions ||
    !invoiceSettings?.showTermsAndConditionOnInvoice
  )
    return null;
  return (
    <View style={{ ...pdfStyle.flexCol, width: "54%" }}>
      <PDFHeadingMd fontSize={7 * fontScale}>
        {t("termsAndConditions")}
      </PDFHeadingMd>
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

const RemarksSectionThermal = ({ invoiceDetails }) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  if (!invoiceDetails?.note) return null;
  return (
    <View style={{ ...pdfStyle.flexRow, gap: 1 * scale, flexWrap: "wrap" }}>
      <PDFHeadingMd fontSize={6 * fontScale} color="black">
        {t("remarks")}:{" "}
      </PDFHeadingMd>
      <PDFBodySmThermal>{invoiceDetails.note}</PDFBodySmThermal>
    </View>
  );
};

const ShippingDetailsSectionThermal = ({ invoiceDetails }) => {
  const { t } = useBridgeContext();
  const { pdfStyle, fontScale } = usePDFStyle();
  if (!hasShippingDetailsSection(invoiceDetails)) return null;
  const lines = getShippingDetailLines(invoiceDetails);
  if (!lines) return null;
  return (
    <>
      <View style={pdfStyle.flexCol}>
        <PDFHeadingMd fontSize={6 * fontScale} color="black">
          {t("shippingDetails")}:
        </PDFHeadingMd>
        {lines.map((line, index) => (
          <PDFBodySmThermal key={index}>{line}</PDFBodySmThermal>
        ))}
      </View>
      <DottedLine />
    </>
  );
};

const BankDetailSection = ({ accountDetail, invoiceSettings }) => {
  const { t } = useBridgeContext();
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
        {t(
          accountDetail?.account_type === "wallet"
            ? "walletDetails"
            : "bankDetails",
        )}
      </PDFHeadingMd>
      <View style={{ ...pdfStyle.flexRow, alignItems: "start" }}>
        <PDFBodySm>
          {t(
            accountDetail?.account_type === "wallet"
              ? "walletName"
              : "bankName",
          )}
          :
        </PDFBodySm>
        <View style={{ maxWidth: "50%" }}>
          <PDFBodyNormal>{accountDetail?.account_name}</PDFBodyNormal>
        </View>
      </View>
      {accountDetail?.account_type !== "wallet" && (
        <View style={{ ...pdfStyle.flexRow, alignItems: "start" }}>
          <PDFBodySm>{t("accountName")}:</PDFBodySm>
          <View style={{ maxWidth: "50%" }}>
            <PDFBodyNormal>{accountDetail?.account_holder}</PDFBodyNormal>
          </View>
        </View>
      )}

      <View style={pdfStyle.flexRow}>
        <PDFBodySm>
          {t(
            accountDetail?.account_type === "wallet"
              ? "walletID"
              : "accountNumber",
          )}
          :
        </PDFBodySm>
        <PDFBodyNormal>{accountDetail?.account_id}</PDFBodyNormal>
      </View>
    </View>
  );
};

const BankDetailSectionCompact = ({ accountDetail, invoiceSettings }) => {
  const { t } = useBridgeContext();
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  if (!accountDetail) return null;
  if (
    accountDetail?.account_type === "cash" ||
    !invoiceSettings.showBankAccountOnInvoice
  )
    return null;
  return (
    <View style={pdfStyle.flexCol}>
      <PDFHeadingMd fontSize={7 * fontScale}>
        {t(
          accountDetail?.account_type === "wallet"
            ? "walletDetails"
            : "bankDetails",
        )}
      </PDFHeadingMd>
      <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {t(
            accountDetail?.account_type === "wallet"
              ? "walletName"
              : "bankName",
          )}
          :
        </PDFBodySmCompact>
        <PDFBodyNormalCompact>
          {accountDetail?.account_name}
        </PDFBodyNormalCompact>
      </View>
      {/* <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {t(
            accountDetail?.account_type === "wallet"
              ? "walletName"
              : "accountName",
          )}
        </PDFBodySmCompact>
        <PDFBodyNormalCompact>
          {accountDetail?.account_name}
        </PDFBodyNormalCompact>
      </View> */}
      {accountDetail?.account_type !== "wallet" && (
        <View style={{ ...pdfStyle.flexRow, alignItems: "start" }}>
          <PDFBodySmCompact>{t("accountName")}:</PDFBodySmCompact>
          <View style={{ maxWidth: "50%" }}>
            <PDFBodyNormalCompact>
              {accountDetail?.account_holder}
            </PDFBodyNormalCompact>
          </View>
        </View>
      )}
      <View style={pdfStyle.flexRow}>
        <PDFBodySmCompact>
          {t(
            accountDetail?.account_type === "wallet"
              ? "walletID"
              : "accountNumber",
          )}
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
  // the total is the headline figure, set apart from the charges above it
  const totalAmountStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
    borderTop: "1px dotted black",
    paddingTop: 4,
  };

  const { t, currencyPositionFormatter, numberFormatter, decimalFormatter } =
    useBridgeContext();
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
          <PDFBodySm>{t("subTotal")}:</PDFBodySm>
          <PDFBodyNormal>{currencyPositionFormatter(subtotal)}</PDFBodyNormal>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            {t("discount")} (
            {numberFormatter(
              decimalFormatter(Number(discountPercent.toFixed(2))),
            )}
            %):
          </PDFBodySm>
          <PDFBodyNormal>
            {currencyPositionFormatter(invoiceDetails?.details.discount_amount)}
          </PDFBodyNormal>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySm>
            {t("tax")} (
            {getTransactionTaxLabel(
              invoiceDetails?.details,
              `${Number(invoiceDetails?.details.tax_percent)}%`,
              PRINTED_TAX_NAME_MAX_LENGTH,
            )}
            ):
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
            {t("roundOff")} {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySm>
          <PDFBodyNormal>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyNormal>
        </View>
      )}

      <View style={totalAmountStyle}>
        <PDFHeadingXL>{t("totalAmount")}:</PDFHeadingXL>
        <PDFHeadingXL>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
          )}
        </PDFHeadingXL>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodyMd>
            {t(`${INVOICE_TYPE_AMOUNT[invoiceDetails?.type]}Amount`)}:
          </PDFBodyMd>
          <PDFBodyMd>{currencyPositionFormatter(receivedAmount)}</PDFBodyMd>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodyMd>{t("amountDue")}:</PDFBodyMd>
          <PDFBodyMd>{currencyPositionFormatter(amountDue)}</PDFBodyMd>
        </View>
      )}
    </View>
  );
};

const BillingDetailSectionCompact = ({ invoiceDetails }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const isQuotation = invoiceDetails?.type === "estimate";
  // the total is the headline figure, set apart from the charges above it
  const totalAmountStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
    borderTop: "1px dotted black",
    paddingTop: 3,
  };

  const { t, currencyPositionFormatter, numberFormatter, decimalFormatter } =
    useBridgeContext();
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
          <PDFBodySmCompact>{t("subTotal")}:</PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(subtotal)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            {t("discount")} (
            {numberFormatter(
              decimalFormatter(Number(discountPercent.toFixed(2))),
            )}
            %):
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(invoiceDetails?.details.discount_amount)}
          </PDFBodyNormalCompact>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmCompact>
            {t("tax")} (
            {getTransactionTaxLabel(
              invoiceDetails?.details,
              `${Number(invoiceDetails?.details.tax_percent)}%`,
              PRINTED_TAX_NAME_MAX_LENGTH,
            )}
            ):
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
            {t("roundOff")} {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySmCompact>
          <PDFBodyNormalCompact>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyNormalCompact>
        </View>
      )}

      <View style={totalAmountStyle}>
        <PDFBodyMd>{t("totalAmount")}:</PDFBodyMd>
        <PDFBodyMd>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
          )}
        </PDFBodyMd>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodyMdCompact>
            {t(`${INVOICE_TYPE_AMOUNT[invoiceDetails?.type]}Amount`)}:
          </PDFBodyMdCompact>
          <PDFBodyMdCompact>
            {currencyPositionFormatter(receivedAmount)}
          </PDFBodyMdCompact>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodyMdCompact>{t("amountDue")}:</PDFBodyMdCompact>
          <PDFBodyMdCompact>
            {currencyPositionFormatter(amountDue)}
          </PDFBodyMdCompact>
        </View>
      )}
    </View>
  );
};

const BillingDetailSectionThermal = ({ invoiceDetails }) => {
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  const isQuotation = invoiceDetails?.type === "estimate";
  // like the printed receipt, the total is set apart by a dashed line
  const totalAmountStyle = {
    ...pdfStyle.flexRow,
    ...pdfStyle.justifyBetween,
    borderTop: "0.5px dashed black",
    paddingTop: 3 * scale,
  };

  const {
    t,
    currencyPositionFormatter,
    numberFormatter,
    decimalFormatter,
    country,
  } = useBridgeContext();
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
          <PDFBodySmThermal>{t("subTotal")}:</PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(subtotal, {
              showCurrencySymbol: country?.code === "ph" ? false : true,
            })}
          </PDFBodyMdThermal>
        </View>
      )}
      {Number(invoiceDetails?.details.discount_amount) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            {t("discount")}(
            {numberFormatter(
              decimalFormatter(Number(discountPercent.toFixed(2))),
            )}
            %):
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(
              invoiceDetails?.details.discount_amount,
              { showCurrencySymbol: country?.code === "ph" ? false : true },
            )}
          </PDFBodyMdThermal>
        </View>
      )}
      {invoiceDetails?.details.tax_percent !== null && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            {t("tax")}(
            {getTransactionTaxLabel(
              invoiceDetails?.details,
              `${Number(invoiceDetails?.details.tax_percent)}%`,
              PRINTED_TAX_NAME_MAX_LENGTH,
            )}
            ):
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(taxAmount, {
              showCurrencySymbol: country?.code === "ph" ? false : true,
            })}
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
          <View style={{ maxWidth: "120px" }}>
            <PDFBodySmThermal>{charge.title}:</PDFBodySmThermal>
          </View>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(charge.charge, {
              showCurrencySymbol: country?.code === "ph" ? false : true,
            })}
          </PDFBodyMdThermal>
        </View>
      ))}
      {Math.abs(roundOff) > 0 && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            {t("roundOff")} {Number(roundOff) > 0 ? "(+)" : "(-)"}:
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(Math.abs(roundOff))}
          </PDFBodyMdThermal>
        </View>
      )}

      <View style={totalAmountStyle}>
        <PDFHeadingLgThermal fontSize={6 * fontScale}>
          {t("totalAmount").toUpperCase()}:
        </PDFHeadingLgThermal>
        <PDFHeadingLgThermal fontSize={6 * fontScale}>
          {currencyPositionFormatter(
            totalAmount > 0
              ? totalAmount
              : Number(invoiceDetails?.total_amount),
            { showCurrencySymbol: country?.code === "ph" ? false : true },
          )}
        </PDFHeadingLgThermal>
      </View>
      {!isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>
            {t(`${INVOICE_TYPE_AMOUNT[invoiceDetails?.type]}Amount`)}:
          </PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(receivedAmount, {
              showCurrencySymbol: country?.code === "ph" ? false : true,
            })}
          </PDFBodyMdThermal>
        </View>
      )}
      {amountDue > 0 && !isQuotation && (
        <View style={{ ...pdfStyle.flexRow, ...pdfStyle.justifyBetween }}>
          <PDFBodySmThermal>{t("amountDue")}:</PDFBodySmThermal>
          <PDFBodyMdThermal>
            {currencyPositionFormatter(amountDue, {
              showCurrencySymbol: country?.code === "ph" ? false : true,
            })}
          </PDFBodyMdThermal>
        </View>
      )}
    </View>
  );
};

// Rendered on delivery notes, where the handover address and carrier are the
// point of the document, and on sales orders, which say where the goods should
// go. Purchase orders don't collect them. A sale converted from either still
// carries them but doesn't print them.
function hasShippingDetailsSection(invoiceDetails) {
  return (
    invoiceDetails?.type === "delivery-note" ||
    invoiceDetails?.type === "sales-order"
  );
}

const ShippingDetailsSection = ({ invoiceDetails, compact = false }) => {
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  const { t } = useBridgeContext();

  const lines = getShippingDetailLines(invoiceDetails);
  if (!lines) return null;

  const BodyText = compact ? PDFBodySmCompact : PDFBodySm;

  return (
    <View style={{ ...pdfStyle.flexCol, width: compact ? "100%" : "54%" }}>
      <PDFHeadingMd {...(compact && { fontSize: 7 * fontScale })}>
        {t("shippingDetails")}
      </PDFHeadingMd>
      {lines.map((line, index) => (
        <BodyText key={index}>{line}</BodyText>
      ))}
    </View>
  );
};

// The handover acknowledgement a delivery note is signed on: one column filled
// in by whoever delivered the goods, one by whoever received them.
const DeliveryAcknowledgementSection = ({ compact = false }) => {
  const { pdfStyle, scale, fontScale } = usePDFStyle();
  const { t } = useBridgeContext();

  const headingSize = (compact ? 6 : 7) * fontScale;
  const fieldSize = (compact ? 5 : 6) * fontScale;
  const fields = ["name", "comment", "date", "signature"];

  const column = (headingKey, borderRightWidth) => (
    <View
      style={{
        ...pdfStyle.flexCol,
        flex: 1,
        gap: 5 * scale,
        padding: 6 * scale,
        borderColor: "#000000",
        borderRightWidth,
      }}
    >
      <Text
        style={{
          ...pdfStyle.headingMd,
          fontSize: headingSize,
          textTransform: "uppercase",
        }}
      >
        {t(headingKey)}
      </Text>
      {fields.map((field) => (
        <Text
          key={field}
          style={{
            ...pdfStyle.headingMd,
            fontSize: fieldSize,
            textTransform: "uppercase",
          }}
        >
          {t(field)}:
        </Text>
      ))}
    </View>
  );

  return (
    <View
      style={{
        ...pdfStyle.flexRow,
        // Compact nests this in the 68%-wide footer column, so fill it there.
        width: compact ? "100%" : "72%",
        borderColor: "#000000",
        borderWidth: 1,
      }}
    >
      {column("deliveredBy", 1)}
      {column("receivedBy", 0)}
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
        alignItems: "flex-end",
        marginTop: 12,
        alignSelf: "flex-end",
      }}
    >
      <View style={pdfStyle.signature}>
        {business?.signature && (
          <Image
            alt="business signature"
            src={toPdfImageSrc(business.signature)}
            style={pdfStyle.signature}
          />
        )}
      </View>
      <PDFHeadingMd>{t("authorizedSignature")}</PDFHeadingMd>
    </View>
  );
};

const SignatureSectionThermal = () => {
  const { pdfStyle } = usePDFStyle();
  const { t, business, invoiceSettings } = useBridgeContext();

  if (!invoiceSettings?.showSignatureOnInvoice || !business?.signature)
    return null;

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
            src={toPdfImageSrc(business.signature)}
          />
        )}
      </View>
      <PDFBodyMdThermal>{t("authorizedSignature")}</PDFBodyMdThermal>
    </View>
  );
};
const INVOICE_PDF_TYPE_TITLE = {
  sale: "salesInvoice",
  "sale-return": "salesReturn",
  estimate: "quotation",
  purchase: "purchaseBill",
  "purchase-return": "purchaseReturn",
  "payment-in": "paymentReceipt",
  "payment-out": "paymentOut",
  "delivery-note": "deliveryNote",
  "sales-order": "salesOrder",
  "purchase-order": "purchaseOrder",
  // sale: "SALES INVOICE",
  // "sale-return": "SALES RETURN",
  // estimate: "QUOTATION",
  // purchase: "PURCHASE BILL",
  // "purchase-return": "PURCHASE RETURN",
  // "payment-in": "PAYMENT RECEIPT",
  // "payment-out": "PAYMENT OUT",
};

const ORDER_TYPES = ["sales-order", "purchase-order"];

// An order only takes a payment when an advance is recorded on it. Without
// one nothing was collected, so a payment mode (or "credit") would mislead.
function isOrderWithoutAdvance(invoiceDetails) {
  return (
    ORDER_TYPES.includes(invoiceDetails?.type) &&
    !(Number(invoiceDetails?.used_amount) > 0)
  );
}

// Quotations, delivery notes and orders are documents in their own right, so
// their pdf title is the document name alone, without "details".
const PDF_TITLE_WITHOUT_DETAILS_TYPES = [
  "estimate",
  "delivery-note",
  ...ORDER_TYPES,
];

const INVOICE_PDF_TYPE_TITLE_PDF = {
  sale: "sales",
  "sale-return": "salesReturn",
  estimate: "quotation",
  purchase: "purchase",
  "purchase-return": "purchaseReturn",
  "delivery-note": "deliveryNote",
  "sales-order": "salesOrder",
  "purchase-order": "purchaseOrder",
};

const BALANCE_LABEL_MAPPINGS = {
  [PARTY_STATUS.give]: "toGive",
  [PARTY_STATUS.receive]: "toReceive",
};

const BALANCE_LABEL_MAPPINGS_THERMAL = {
  [PARTY_STATUS.give]: "netPayable",
  [PARTY_STATUS.receive]: "netReceivable",
  [PARTY_STATUS.settled]: "netReceivable",
};

const PARTY_NAME_LABEL_MAPPINGS = {
  "payment-in": "receivedFrom",
  "payment-out": "paidTo",
  sale: "party",
  "sale-return": "party",
  estimate: "party",
  purchase: "party",
  "purchase-return": "party",
  "delivery-note": "party",
  "sales-order": "party",
  "purchase-order": "party",
};

const TOTAL_AMOUNT_LABEL_MAPPINGS = {
  "payment-in": "receivedAmount",
  "payment-out": "paidAmount",
  sale: "totalAmount",
  "sale-return": "totalAmount",
  estimate: "totalAmount",
  purchase: "totalAmount",
  "purchase-return": "totalAmount",
  "delivery-note": "totalAmount",
  "sales-order": "totalAmount",
  "purchase-order": "totalAmount",
};

const INVOICE_TYPE_NUMBER_PRINT = {
  sale: "invoiceNo",
  "sale-return": "returnNo",
  estimate: "voucherNo",
  purchase: "billNo",
  "purchase-return": "returnNo",
  "payment-in": "voucherNo",
  "payment-out": "voucherNo",
  "delivery-note": "noteNo",
  "sales-order": "orderNo",
  "purchase-order": "orderNo",
};

const StandardPreviewInvoicePdf = ({
  user,
  invoiceSettings,
  invoiceDetails,
  accountDetail,
  isLoading,
}) => {
  const { t, business, country } = useBridgeContext();
  const { pdfStyle, pageSize, scale, fontScale } = usePDFStyle();
  const styleColor = invoiceSettings?.defaultInvoiceStyle.color || "#3ab98d";
  // A delivery note records goods handed over, not money: it drops every amount
  // column and total, and gains shipping + handover acknowledgement blocks.
  const isDeliveryNote = invoiceDetails?.type === "delivery-note";

  if (isLoading) return <Document></Document>;

  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <PDFHeaderSection />
        <PDFTitle style={{ textTransform: "uppercase" }}>
          {t(INVOICE_PDF_TYPE_TITLE_PDF[invoiceDetails?.type])}{" "}
          {!PDF_TITLE_WITHOUT_DETAILS_TYPES.includes(invoiceDetails?.type) &&
            t("details")}
        </PDFTitle>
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
            hideAmounts={isDeliveryNote}
          />
        ) : (
          <View style={{ height: 2.5, backgroundColor: styleColor }} />
        )}
        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View
            style={{ ...pdfStyle.flexCol, gap: 10 * scale, height: "100%" }}
          >
            {!isDeliveryNote && (
              <AmountDetailSection invoiceDetails={invoiceDetails} />
            )}
            {invoiceSettings?.showRemarksOnInvoice && (
              <RemarksSection invoiceDetails={invoiceDetails} />
            )}
            <TermsSection invoiceSettings={invoiceSettings} />
            {hasShippingDetailsSection(invoiceDetails) && (
              <ShippingDetailsSection invoiceDetails={invoiceDetails} />
            )}
            {!isDeliveryNote && (
              <BankDetailSection
                accountDetail={accountDetail}
                invoiceSettings={invoiceSettings}
              />
            )}
          </View>

          {!isDeliveryNote && (
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <BillingDetailSection invoiceDetails={invoiceDetails} />
            </View>
          )}
        </View>
        {isDeliveryNote && (
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <DeliveryAcknowledgementSection />
            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <SignatureSection />
            </View>
          </View>
        )}
        {!isDeliveryNote && (
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <View>
              {business.bankQr && invoiceSettings.showBankQrOnInvoice ? (
                <View style={pdfStyle.flexCol}>
                  <PDFHeadingMd>{t("scanQRForPayment")}</PDFHeadingMd>
                  <Image
                    alt="QR scan"
                    style={pdfStyle.qr}
                    src={toPdfImageSrc(business.bankQr)}
                  />
                </View>
              ) : invoiceDetails?.type === "sale" &&
                invoiceDetails?.details.tax_percent !== null ? null : (
                <View></View>
              )}

              {invoiceDetails?.type == "sale" &&
                country.showProformaInvoice && (
                  <Text
                    style={{
                      fontWeight: 400,
                      color: "#000000",
                      fontSize: 8 * fontScale,
                      // fontStyle: "italic",
                      marginTop: 18.5 * scale,
                    }}
                  >
                    *{t("proformaInvoice")}
                  </Text>
                )}
            </View>

            <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
              <SignatureSection />
            </View>
          </View>
        )}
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
  const { t, business, country } = useBridgeContext();
  const { pdfStyle, pageSize, scale, fontScale } = usePDFStyle();
  const isDeliveryNote = invoiceDetails?.type === "delivery-note";

  if (isLoading) return <Document></Document>;
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.compactPage}>
        <PDFCompactHeaderSection />
        <PDFTitle
          fontSize={10 * fontScale}
          style={{ textTransform: "uppercase" }}
        >
          {t(INVOICE_PDF_TYPE_TITLE_PDF[invoiceDetails?.type])}{" "}
          {!PDF_TITLE_WITHOUT_DETAILS_TYPES.includes(invoiceDetails?.type) &&
            t("details")}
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
            hideAmounts={isDeliveryNote}
          />
        ) : (
          <View style={{ height: 2.5, backgroundColor: "#3AB98D" }} />
        )}

        <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
          <View
            style={{
              ...pdfStyle.flexCol,
              gap: 7 * scale,
              height: "100%",
              // Without a width this column shrinks to its text, squeezing the
              // delivery acknowledgement columns sized as a share of it.
              ...(isDeliveryNote && { width: "68%" }),
            }}
          >
            {!isDeliveryNote && (
              <AmountDetailSectionCompact invoiceDetails={invoiceDetails} />
            )}
            {invoiceSettings?.showRemarksOnInvoice && (
              <RemarksSectionCompact invoiceDetails={invoiceDetails} />
            )}
            <TermsSectionCompact invoiceSettings={invoiceSettings} />
            {hasShippingDetailsSection(invoiceDetails) && (
              <ShippingDetailsSection invoiceDetails={invoiceDetails} compact />
            )}
            {!isDeliveryNote && (
              <BankDetailSectionCompact
                accountDetail={accountDetail}
                invoiceSettings={invoiceSettings}
              />
            )}

            {isDeliveryNote && <DeliveryAcknowledgementSection compact />}

            {!isDeliveryNote &&
              business.bankQr &&
              invoiceSettings.showBankQrOnInvoice && (
                <View style={pdfStyle.flexCol}>
                  <PDFHeadingMd>{t("scanQRForPayment")}</PDFHeadingMd>
                  <Image
                    alt="QR scan"
                    style={pdfStyle.qr}
                    src={toPdfImageSrc(business.bankQr)}
                  />
                </View>
              )}

            {invoiceDetails?.type == "sale" && country.showProformaInvoice && (
              <Text
                style={{
                  fontWeight: 400,
                  color: "#000000",
                  fontSize: 8 * fontScale,
                  // fontStyle: "italic",
                  marginTop: 18.5 * scale,
                }}
              >
                *{t("proformaInvoice")}
              </Text>
            )}
          </View>
          <View style={{ ...pdfStyle.flexCol, gap: 18.5 * scale }}>
            {!isDeliveryNote && (
              <BillingDetailSectionCompact invoiceDetails={invoiceDetails} />
            )}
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
  const { pdfStyle, pageSize, scale, fontScale } = usePDFStyle();
  const { t, currencyPositionFormatter, country } = useBridgeContext();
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
        <PDFTitle fontSize={6 * fontScale} color="black">
          {t(INVOICE_PDF_TYPE_TITLE_PDF[invoiceDetails?.type])}{" "}
          {!PDF_TITLE_WITHOUT_DETAILS_TYPES.includes(invoiceDetails?.type) &&
            t("details")}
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
            <PDFHeadingLgThermal fontSize={6 * fontScale}>
              {t(TOTAL_AMOUNT_LABEL_MAPPINGS[invoiceDetails?.type])}:
            </PDFHeadingLgThermal>
            <PDFHeadingLgThermal fontSize={6 * fontScale}>
              {currencyPositionFormatter(invoiceDetails?.total_amount ?? 0, {
                showCurrencySymbol: country?.code === "ph" ? false : true,
              })}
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

        {/* without a note the section renders nothing, so its divider would
            stack on the one above */}
        {invoiceSettings?.showRemarksOnInvoice && invoiceDetails?.note && (
          <>
            <RemarksSectionThermal invoiceDetails={invoiceDetails} />
            <DottedLine />
          </>
        )}

        <ShippingDetailsSectionThermal invoiceDetails={invoiceDetails} />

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
  isOrderWithoutAdvance,
  hasShippingDetailsSection,
};

import {
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableHeaderRow,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, View } from "@react-pdf/renderer";
import {
  ReportPDFInfoSection,
  ReportPDFSeparator,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import { PROFIT_LOSS_DATA_MAP } from "./profit-and-loss-report-section";

export const ProfitAndLossPdf = ({ reports, fromDate, toDate }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title={t("profitAndLossReport")}
            fromDate={fromDate}
            toDate={toDate}
          ></ReportPDFInfoSection>
          <ReportPDFSeparator />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("particulars")}</PDFTableHead>
              <PDFTableHead>{t("amount")}</PDFTableHead>
            </PDFTableHeaderRow>
            {PROFIT_LOSS_DATA_MAP.map(({ column, accessor, symbol, level }) => (
              <PDFTableRow key={column}>
                <PDFTableCell
                  textPaddingLeft={level === 2 ? 24 : 0}
                  fontWeight={
                    [
                      "grossProfit",
                      "netLoss",
                      "netSale",
                      "netPurchase",
                    ].includes(column)
                      ? "600"
                      : "400"
                  }
                >
                  {column === "grossProfit"
                    ? reports?.[accessor] < 0
                      ? t("grossLoss")
                      : t("grossProfit")
                    : profitLoss.column === "netLoss"
                      ? reports?.[accessor] < 0
                        ? t("netLoss")
                        : t("netProfit")
                      : column}{" "}
                  {symbol ? `(${symbol})` : null}
                </PDFTableCell>
                <PDFTableCell
                  fontWeight={
                    [
                      "grossProfit",
                      "netLoss",
                      "netSale",
                      "netPurchase",
                    ].includes(column)
                      ? "600"
                      : "400"
                  }
                >
                  {currencyPositionFormatter(reports?.[accessor] ?? 0)}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

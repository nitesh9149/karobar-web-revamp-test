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
import {
  filterStockData,
  PROFIT_LOSS_DATA_MAP,
} from "./profit-and-loss-report-section";

export const ProfitAndLossPdf = ({
  reports,
  fromDate,
  toDate,
  showStockBasedProfit,
}) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter } = useBridgeContext();
  const modifiedProfitLossData = filterStockData(
    PROFIT_LOSS_DATA_MAP,
    showStockBasedProfit,
  );
  return (
    <Document key={modifiedProfitLossData.length}>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title={t("profitAndLossReport")}
            fromDate={fromDate}
            toDate={toDate}
          />
          <ReportPDFSeparator />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("particulars")}</PDFTableHead>
              <PDFTableHead>{t("amount")}</PDFTableHead>
            </PDFTableHeaderRow>
            {modifiedProfitLossData.map((profitLoss) => (
              <PDFTableRow key={profitLoss.column}>
                <PDFTableCell
                  textPaddingLeft={profitLoss.level === 2 ? 24 : 0}
                  fontWeight={
                    !showStockBasedProfit && profitLoss.column === "netSale"
                      ? "400"
                      : [
                            "grossProfit",
                            "netLoss",
                            "netSale",
                            "netPurchase",
                          ].includes(profitLoss.column)
                        ? "600"
                        : "400"
                  }
                >
                  {profitLoss.column === "grossProfit"
                    ? reports?.[profitLoss.accessor] < 0
                      ? t("grossLoss")
                      : t("grossProfit")
                    : profitLoss.column === "netLoss"
                      ? reports?.[profitLoss.accessor] < 0
                        ? t("netLoss")
                        : t("netProfit")
                      : t(profitLoss.column)}{" "}
                  {profitLoss.symbol ? `(${profitLoss.symbol})` : null}
                </PDFTableCell>
                <PDFTableCell
                  fontWeight={
                    !showStockBasedProfit && profitLoss.column === "netSale"
                      ? "400"
                      : [
                            "grossProfit",
                            "netLoss",
                            "netSale",
                            "netPurchase",
                          ].includes(profitLoss.column)
                        ? "600"
                        : "400"
                  }
                >
                  {currencyPositionFormatter(
                    reports?.[profitLoss.accessor] ?? 0,
                  )}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

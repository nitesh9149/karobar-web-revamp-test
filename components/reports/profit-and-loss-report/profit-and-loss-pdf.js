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

export const ProfitAndLossPdf = ({
  reports,
  fromDate,
  toDate,
  isHideStock,
}) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="Profit and Loss Report"
            fromDate={fromDate}
            toDate={toDate}
          />
          <ReportPDFSeparator />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Particulars</PDFTableHead>
              <PDFTableHead>Amount</PDFTableHead>
            </PDFTableHeaderRow>
            {PROFIT_LOSS_DATA_MAP.map((profitLoss) => {
              if (isHideStock) {
                if (
                  profitLoss?.accessor === "opening_stock" ||
                  profitLoss?.accessor === "closing_stock"
                )
                  return;
              }
              return (
                <PDFTableRow key={profitLoss.column}>
                  <PDFTableCell
                    textPaddingLeft={profitLoss?.level === 2 ? 24 : 0}
                    fontWeight={
                      profitLoss.column === "Gross Profit" ||
                      profitLoss.column === "Net Loss" ||
                      profitLoss.column === "Net Sale" ||
                      profitLoss.column === "Net Purchase"
                        ? "600"
                        : "400"
                    }
                  >
                    {profitLoss.column === "Gross Profit"
                      ? reports?.[profitLoss?.accessor] < 0
                        ? "Gross Loss"
                        : "Gross Profit"
                      : profitLoss.column === "Net Loss"
                        ? reports?.[profitLoss?.accessor] < 0
                          ? "Net Loss"
                          : "Net Profit"
                        : profitLoss.column}{" "}
                    {profitLoss?.symbol ? `(${profitLoss.symbol})` : null}
                  </PDFTableCell>
                  <PDFTableCell
                    fontWeight={
                      profitLoss.column === "Gross Profit" ||
                      profitLoss.column === "Net Loss" ||
                      profitLoss.column === "Net Sale" ||
                      profitLoss.column === "Net Purchase"
                        ? "600"
                        : "400"
                    }
                  >
                    {currencyPositionFormatter(
                      reports?.[profitLoss.accessor] ?? 0,
                    )}
                  </PDFTableCell>
                </PDFTableRow>
              );
            })}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

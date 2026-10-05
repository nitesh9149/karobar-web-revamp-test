import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableHeaderRow,
  PDFTableRow,
  usePDFStyle,
  PDF_TEXT_SCALE,
} from "@/components/pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import { getNameFromTransactionType } from "../all-transactions-report/all-transactions-report-section";
import {
  ReportPDFInfoSection,
  ReportPDFLabelValueDisplay,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";

export const DaybookPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter, translateTypeWithNumber } =
    useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="dayBookReport"
            fromDate={pdfProps?.currentDate}
          >
            <ReportPDFLabelValueDisplay
              width={140}
              label="moneyIn"
              value={currencyPositionFormatter(pdfProps?.moneyIn ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width={140}
              label="moneyOut"
              value={currencyPositionFormatter(pdfProps?.moneyOut ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width={140}
              label={`${t("totalSales")} (${t("sales")} - ${t("salesReturn")})`}
              value={currencyPositionFormatter(pdfProps?.totalSales ?? 0)}
            />

            <ReportPDFLabelValueDisplay
              width={140}
              label={`${t("totalPurchases")} (${t("purchase")} - ${t("purchaseReturn")})`}
              value={currencyPositionFormatter(pdfProps?.totalPurchases ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width={140}
              color="black"
              weight="600"
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
              label={`${t("netAmount")} (${t("moneyIn")} - ${t("moneyOut")})`}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`${t("total")} ${t("transactions")}`}
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexBasis="15%">{t("txnType")}</PDFTableHead>
              <PDFTableHead flexBasis="15%">{t("name")}</PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>
              <PDFTableHead>{t("moneyIn")}</PDFTableHead>
              <PDFTableHead>{t("moneyOut")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell flexBasis="15%" charWidth={50}>
                    {translateTypeWithNumber({
                      type: report.type,
                      number: report.number,
                      manualNumber: report.manual_number,
                    })}
                    {/* {report?.type_title
                      ? `${report.type_title} ${
                          report?.number
                            ? `#${
                                report.manual_number
                                  ? report.manual_number
                                  : report.number
                              }`
                            : ""
                        }`
                      : PDF_FALLBACK_TEXT}*/}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="15%">
                    {getNameFromTransactionType(report, t)}
                    {report?.type === "expense" && report?.party_name && (
                      <Text
                        style={{
                          fontSize: 8 * PDF_TEXT_SCALE,
                          color: "#211F26",
                        }}
                      >
                        {"\n"}
                        {report.party_name}
                      </Text>
                    )}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.total_amount
                      ? currencyPositionFormatter(report.total_amount)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.money_in
                      ? currencyPositionFormatter(report.money_in)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.money_out
                      ? currencyPositionFormatter(report.money_out)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                </PDFTableRow>
              ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

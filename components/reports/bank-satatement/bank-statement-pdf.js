import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableHeaderRow,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const BankStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title={`${
              pdfProps?.bankName
                ? `${pdfProps.bankName} Bank Statement`
                : "Bank Statement"
            }`}
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            <ReportPDFLabelValueDisplay
              label="Transaction"
              width="65"
              color="dark"
              value={pdfProps?.transaction}
            />
            <ReportPDFLabelValueDisplay
              label="Overall Balance"
              width="65"
              color="dark"
              weight="500"
              value={
                pdfProps?.totalAmount
                  ? currencyPositionFormatter(pdfProps.totalAmount)
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Entries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Particular</PDFTableHead>
              <PDFTableHead>Notes/Remarks</PDFTableHead>
              <PDFTableHead>Cash In</PDFTableHead>
              <PDFTableHead>Cash Out</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.type_title
                    ? `${report.type_title} ${
                        report?.number ? `#${report.number}` : ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>{report?.note || PDF_FALLBACK_TEXT}</PDFTableCell>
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

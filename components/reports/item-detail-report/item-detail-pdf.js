import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ItemDetailPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { quantityFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>
                Item Detail Report of {pdfProps?.itemName}
              </Text>
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Activity"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Txn Typ</PDFTableHead>
              <PDFTableHead>Party Name</PDFTableHead>
              <PDFTableHead>Quantity</PDFTableHead>
              <PDFTableHead>Closing Quantity</PDFTableHead>
            </PDFTableRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date, "MMM dd, yyyy")
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>{report?.type || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>
                  {report?.party_details?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.net_quantity
                    ? `${quantityFormatter(report.net_quantity ?? 0)}{" "}${
                        report?.primary_unit_title
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.net_quantity
                    ? `${quantityFormatter(report.net_quantity ?? 0)}{" "}${
                        report?.primary_unit_title
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.closing_quantity
                    ? `${quantityFormatter(report.closing_quantity ?? 0)}{" "}${
                        report?.primary_unit_title
                      }`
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

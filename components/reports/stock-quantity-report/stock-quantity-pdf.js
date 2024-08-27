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
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const StockQuantityPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { quantityFormatter, dateFormatter, invoiceSettings } =
    useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>Stock Quantity Report</Text>
              <ReportPDFLabelValueDisplay
                label="From"
                type="date"
                value={
                  pdfProps?.fromDate ? dateFormatter(pdfProps.fromDate) : null
                }
              />
              <ReportPDFLabelValueDisplay
                label="To"
                type="date"
                value={pdfProps?.toDate ? dateFormatter(pdfProps.toDate) : null}
              />
            </View>
            <View style={pdfStyle.flexCol}>
              <ReportPDFLabelValueDisplay
                label="Category"
                color="dark"
                value={pdfProps?.category}
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Items"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Item Name</PDFTableHead>
              <PDFTableHead>Opening QTY.</PDFTableHead>
              <PDFTableHead>QTY. In</PDFTableHead>
              <PDFTableHead>QTY. Out</PDFTableHead>
              <PDFTableHead>Closing QTY.</PDFTableHead>
            </PDFTableRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>{report?.name || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>
                  {report?.opening_stock
                    ? `${quantityFormatter(report?.opening_stock ?? 0)} ${
                        (invoiceSettings?.showItemUnitOnInvoice &&
                          report?.primary_unit_title) ||
                        ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.quantity_in
                    ? `${quantityFormatter(report?.quantity_in ?? 0)} ${
                        (invoiceSettings?.showItemUnitOnInvoice &&
                          report?.primary_unit_title) ||
                        ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.quantity_out
                    ? `${quantityFormatter(report?.quantity_out ?? 0)} ${
                        (invoiceSettings?.showItemUnitOnInvoice &&
                          report?.primary_unit_title) ||
                        ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {quantityFormatter(report?.net_quantity ?? 0)}{" "}
                  {invoiceSettings?.showItemUnitOnInvoice &&
                    report?.primary_unit_title}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

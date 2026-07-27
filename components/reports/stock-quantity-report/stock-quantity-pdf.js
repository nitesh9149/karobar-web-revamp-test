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
import { Document, Page, View } from "@react-pdf/renderer";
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
  const { t, quantityFormatter } = useBridgeContext();
  const totals = (reports ?? []).reduce(
    (acc, report) => {
      acc.openingStock += Number(report?.opening_stock ?? 0);
      acc.quantityIn += Number(report?.quantity_in ?? 0);
      acc.quantityOut += Number(report?.quantity_out ?? 0);
      acc.closingQuantity += Number(report?.closing_quantity ?? 0);
      return acc;
    },
    { openingStock: 0, quantityIn: 0, quantityOut: 0, closingQuantity: 0 },
  );
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="stockQuantityReport"
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            <ReportPDFLabelValueDisplay
              label="category"
              color="dark"
              value={pdfProps?.category}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalItems"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexBasis="15%">{t("itemName")}</PDFTableHead>
              <PDFTableHead>{t("openingQty")}.</PDFTableHead>
              <PDFTableHead>{t("qtyIn")}</PDFTableHead>
              <PDFTableHead>{t("qtyOut")}</PDFTableHead>
              <PDFTableHead>{t("closingQty")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell flexBasis="15%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.opening_stock
                    ? `${quantityFormatter(report?.opening_stock ?? 0)} ${
                        report?.primary_unit_title || ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.quantity_in
                    ? `${quantityFormatter(report?.quantity_in ?? 0)} ${
                        report?.primary_unit_title || ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.quantity_out
                    ? `${quantityFormatter(report?.quantity_out ?? 0)} ${
                        report?.primary_unit_title || ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {quantityFormatter(report?.closing_quantity ?? 0)}{" "}
                  {report?.primary_unit_title}
                </PDFTableCell>
              </PDFTableRow>
            ))}
            {reports?.length > 0 && (
              <PDFTableRow>
                <PDFTableCell flexBasis="15%" fontWeight={700}>
                  {t("total")}
                </PDFTableCell>
                <PDFTableCell fontWeight={700}>
                  {quantityFormatter(totals.openingStock)}
                </PDFTableCell>
                <PDFTableCell fontWeight={700}>
                  {quantityFormatter(totals.quantityIn)}
                </PDFTableCell>
                <PDFTableCell fontWeight={700}>
                  {quantityFormatter(totals.quantityOut)}
                </PDFTableCell>
                <PDFTableCell fontWeight={700}>
                  {quantityFormatter(totals.closingQuantity)}
                </PDFTableCell>
              </PDFTableRow>
            )}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

import {
  PDF_FALLBACK_TEXT,
  PDFBodyMd,
  PDFHeaderSection,
  PDFReportTitle,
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
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import { getItemQuantitySign } from "./item-detail-report-section";

export const ItemDetailPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, quantityFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            title={t("itemDetailReportFill", { itemName: pdfProps?.itemName })}
          />
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalActivity"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead>{t("txnType")}</PDFTableHead>
              <PDFTableHead flexBasis="15%">{t("partyName")}</PDFTableHead>
              <PDFTableHead>{t("quantity")}</PDFTableHead>
              <PDFTableHead>{t("closingQuantity")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date, "MMM dd, yyyy")
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell charWidth={25}>
                  {report?.type_title ? report?.type_title : ""}{" "}
                  {report?.number || report.manual_number ? "#" : ""}
                  {report?.manual_number
                    ? report?.manual_number
                    : report?.number
                      ? report?.number
                      : ""}
                </PDFTableCell>
                <PDFTableCell flexBasis="15%">
                  {report?.party_name
                    ? report.party_name
                    : t(TRANSACTION_PARTY_NAME_MAP[report?.type]) ||
                      PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {getItemQuantitySign(report?.quantity, report?.type)}{" "}
                  {quantityFormatter(report?.quantity ?? 0)}{" "}
                  {report?.unit_title || ""}
                </PDFTableCell>
                {pdfProps?.itemType === "service" ? (
                  <PDFTableCell>{PDF_FALLBACK_TEXT}</PDFTableCell>
                ) : (
                  <PDFTableCell>
                    {quantityFormatter(report?.net_quantity ?? 0)}{" "}
                    {report?.primary_unit_title}
                  </PDFTableCell>
                )}
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

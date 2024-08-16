import React from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PdfViewer = ({
  url,
  pageNumber = 1,
  loading = false,
  pageLoading,
  pageWidth = 600,
  ...props
}) => {
  return (
    <Document file={url} loading={loading} noData="" {...props}>
      <Page pageNumber={pageNumber} loading={pageLoading} width={pageWidth} />
    </Document>
  );
};

export default PdfViewer;

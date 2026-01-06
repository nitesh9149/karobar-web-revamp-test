import React, { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PdfViewer = ({
  url,
  pageNumber = 1,
  loading = false,
  pageLoading,
  pageWidth = 794,
  ...props
}) => {
  const [numPages, setNumPages] = useState(null);
  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }
  return (
    <Document
      onLoadSuccess={onDocumentLoadSuccess}
      file={url}
      loading={loading}
      className="space-y-2 bg-secondary"
      noData=""
      {...props}
    >
      {Array.from(new Array(numPages), (el, index) => (
        <Page
          key={`page_${index + 1}`}
          pageNumber={index + 1}
          loading={pageLoading}
          width={pageWidth}
        />
      ))}
    </Document>
  );
};

export default PdfViewer;

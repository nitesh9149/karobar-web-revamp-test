import React from "react";
import { Document, Page, pdfjs } from "react-pdf";

if (typeof Promise.withResolvers === "undefined") {
  if (window)
    window.Promise.withResolvers = function () {
      let resolve, reject;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
}

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const PdfViewer = ({
  url,
  pageNumber = 1,
  loading = false,
  pageLoading,
  ...props
}) => {
  return (
    <Document file={url} loading={loading} {...props}>
      <Page pageNumber={pageNumber} loading={pageLoading} />
    </Document>
  );
};

export default PdfViewer;

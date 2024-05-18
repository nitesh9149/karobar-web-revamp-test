import React, { useState } from "react";
import { ButtonWithLoader } from "../ui/button";
import { DownloadIcon } from "../icons";
import { usePartySampleData } from "@/query-mutations/parties";
import { utils, writeFile } from "xlsx";

function DownloadSampleButton({ sample, ...props }) {
  const [downloading, setDownloading] = useState(false);

  const { data: partySample } = usePartySampleData();

  if (!sample) throw new Error("sample must be passed");

  const handleDownload = () => {
    setDownloading(true);
    // Define the header
    const headers = [...partySample];

    // Create a new workbook
    const workbook = utils.book_new();

    // Create a worksheet with the headers
    const worksheetData = [headers];
    const worksheet = utils.aoa_to_sheet(worksheetData);

    // Append the worksheet to the workbook
    utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Generate Excel file and trigger download
    writeFile(workbook, "sample.xlsx");
    setDownloading(false);
  };

  return (
    <ButtonWithLoader
      onClick={handleDownload}
      size="2"
      disabledAndLoading={downloading}
      iconStart={DownloadIcon}
      intent="outline"
      {...props}
    />
  );
}

export { DownloadSampleButton };

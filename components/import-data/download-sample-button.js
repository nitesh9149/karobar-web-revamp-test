import React, { useState } from "react";
import { ButtonWithLoader } from "../ui/button";
import { DownloadIcon } from "../icons";

function DownloadSampleButton({ sample, ...props }) {
  const [downloading, setDownloading] = useState(false);
  if (!sample) throw new Error("sample must be passed");

  async function handleDownloadSample() {
    setDownloading(true);
    const link = document.createElement("a");
    link.href =
      sample === "party"
        ? "/img/Import Parties Sample.xlsx"
        : sample === "item"
        ? "/img/Import Items Sample.xlsx"
        : null;
    link.download =
      sample === "party"
        ? "Import Parties Sample.xlsx"
        : "Import Items Sample.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloading(false);
  }

  return (
    <ButtonWithLoader
      onClick={handleDownloadSample}
      size="2"
      disabledAndLoading={downloading}
      iconStart={DownloadIcon}
      intent="outline"
      {...props}
    />
  );
}

export { DownloadSampleButton };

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
        ? "/img/parties-sample.xlsx"
        : sample === "item"
        ? "/img/items-sample.xlsx"
        : null;
    link.download = `${sample}-sample.xlsx`;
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

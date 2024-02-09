import React, { useState } from "react";
import { Button } from "../ui/button";
import { DownloadIcon } from "../icons";
import { sleep } from "@/lib/utils";

function DownloadSampleButton({ sample, ...props }) {
  const [downloading, setDownloading] = useState(false);

  if (!sample) throw new Error("sample must be passed");

  async function handleDownloadSample() {
    setDownloading(true);
    await sleep(500);
    const link = document.createElement("a");
    link.href =
      sample === "party"
        ? "/img/import-sample.csv"
        : sample === "item"
        ? "/img/import-sample.csv"
        : null;
    link.download = `${sample}-sample.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloading(false);
  }

  return (
    <Button
      onClick={handleDownloadSample}
      size="2"
      disabled={downloading}
      iconStart={DownloadIcon}
      intent="outline"
      {...props}
    />
  );
}

export { DownloadSampleButton };

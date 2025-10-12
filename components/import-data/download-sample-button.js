import React, { useState } from "react";
import { ButtonWithLoader } from "../ui/button";
import { DownloadIcon } from "../icons";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const fileName = {
  indonesia: {
    party: "Sampel Impor Pihak",
    item: "Sampel Impor Barang",
  },
  bangladesh: {
    party: "importPartiesSample",
    item: "importItemsSample",
  },
  nepal: {
    party: "importPartiesSample",
    item: "importItemsSample",
  },
};

function DownloadSampleButton({ sample, ...props }) {
  const [downloading, setDownloading] = useState(false);
  const { t } = useTranslation();

  async function handleDownloadSample() {
    setDownloading(true);

    const isPartySample = sample === "party";

    const link = document.createElement("a");

    const region = process.env.NEXT_PUBLIC_REGION;

    link.href =
      `/region/${region}` +
      (isPartySample
        ? "/xlsx/import-parties-sample.xlsx"
        : "/xlsx/import-items-sample.xlsx");

    link.download = isPartySample
      ? `${t(fileName[region].party)}.xlsx`
      : `${t(fileName[region].item)}.xlsx`;

    mixpanel.trackImportAction({
      isParty: isPartySample,
      downloadSample: true,
    });

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloading(false);
  }

  return (
    <ButtonWithLoader
      size="2"
      intent="outline"
      iconStart={DownloadIcon}
      onClick={handleDownloadSample}
      disabledAndLoading={downloading}
      {...props}
    />
  );
}

export { DownloadSampleButton };

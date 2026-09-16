import Image from "next/image";
import { ImportStep } from "../import-step";
import { DownloadSampleButton } from "../download-sample-button";
import { useTranslation } from "@/lib/next-i18next";
import RegionImage from "@/components/region-image";

function ImportItemsSteps() {
  const { t } = useTranslation();
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title="downloadFileAndImportData"
          description="downloadSampleExcelAndEnterYourData"
        >
          <figure className="overflow-x-auto scrollbar-thin [--scrollbar-track:transparent] [--scrollbar-thumb:var(--thumb-color,transparent)] hover:[--thumb-color:var(--thumb)]">
            <RegionImage
              width={2928}
              height={276}
              alt="Import Item Sample"
              src="items-sample.png"
              className="h-[120px] w-auto max-w-none"
            />
          </figure>
          <div className="flex flex-col gap-3 mt-4 md:flex-row">
            <DownloadSampleButton sample="item">
              {t("downloadSampleFile")}
            </DownloadSampleButton>
            {/* <WatchVideoDialog
              size="2"
              title="Import Items"
              videoLabel="Watch Video"
              linkEmbed="-Yxr2dTbJnM"
            /> */}
          </div>
        </ImportStep>
        <ImportStep
          className="max-w-[340px]"
          title="reviewAndAdjustData"
          description="reviewTheDataToBeImported"
        />
        <ImportStep
          className="max-w-[340px]"
          title="confirmAndImport"
          description="importProcess"
        />
      </ol>
    </div>
  );
}

export { ImportItemsSteps };

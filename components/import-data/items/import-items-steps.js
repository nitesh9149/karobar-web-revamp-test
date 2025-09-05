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
          <figure className="relative aspect-[6.4]">
            <RegionImage
              fill
              alt="Import Item Sample"
              src="items-sample.png"
              className="object-cover object-top"
            />
          </figure>
          <div className="flex md:flex-row flex-col gap-3 mt-4">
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

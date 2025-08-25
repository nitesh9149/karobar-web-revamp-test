import Image from "next/image";
import { ImportStep } from "../import-step";
import { DownloadSampleButton } from "../download-sample-button";
import { useTranslation } from "@/lib/next-i18next";
import RegionImage from "@/components/region-image";

function ImportPartiesSteps() {
  const { t } = useTranslation();
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title="downloadFileAndImportData"
          description="downloadSampleExcelAndEnterYourData"
        >
          <figure className="relative aspect-[4.8]">
            <RegionImage
              fill
              alt="Import Party Sample"
              className="object-cover"
              src="party-sample.png"
            />
          </figure>

          <div className="flex md:flex-row flex-col gap-3 mt-4">
            <DownloadSampleButton sample="party">
              {t("downloadSampleFile")}
            </DownloadSampleButton>

            {/* <WatchVideoDialog
              size="2"
              title="Parties Watch Video"
              linkEmbed="GK66jfthQF8?si=RBYb8d63lSGIU5q5"
              videoLabel="Watch Video"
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

export { ImportPartiesSteps };

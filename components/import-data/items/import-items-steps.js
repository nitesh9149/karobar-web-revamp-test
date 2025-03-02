import Image from "next/image";
import { ImportStep } from "../import-step";
import { DownloadSampleButton } from "../download-sample-button";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { useTranslation } from "next-i18next";

function ImportItemsSteps() {
  const { t } = useTranslation();
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title={t("downloadFileAndImportData")}
          description={t("downloadSampleExcelAndEnterYourData")}
        >
          <figure className="relative aspect-[6.4]">
            <Image
              alt="Import Sample"
              fill
              // className="object-cover"
              src={"/img/items-sample.png"}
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
          title={t("reviewAndAdjustData")}
          description={t("reviewTheDataToBeImported")}
        />
        <ImportStep
          className="max-w-[340px]"
          title={t("confirmAndImport")}
          description={t("importProcess")}
        />
      </ol>
    </div>
  );
}

export { ImportItemsSteps };

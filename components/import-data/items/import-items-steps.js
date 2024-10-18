import Image from "next/image";
import { ImportStep } from "../import-step";
import { DownloadSampleButton } from "../download-sample-button";
import { WatchVideoDialog } from "@/components/watch-video-dialog";

function ImportItemsSteps() {
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title="1. Download the file & Import Data"
          description="Download our sample excel file and enter your data according to the file format."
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
              Download Sample File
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
          title="2. Review & Adjust Data"
          description="Review the data to be imported from the app. If there are any errors, you can fix it from the app itself and make your data ready to import."
        />
        <ImportStep
          className="max-w-[340px]"
          title="3. Confirm & Import"
          description="When everything is ready to import you can start the import the process and your data will be imported shortly."
        />
      </ol>
    </div>
  );
}

export { ImportItemsSteps };

import Image from "next/image";
import { ImportStep } from "../import-step";
import { Button } from "../../ui/button";
import { PlayIcon } from "../../icons";
import { DownloadSampleButton } from "../download-sample-button";
import { WatchVideoDialog } from "@/components/watch-video-dialog";

function ImportItemsSteps() {
  return (
    <div className="border border-soft rounded-4">
      <ol className="p-6 space-y-6">
        <ImportStep
          title="1. Verify the format & Import"
          description="Ensure your CSV file follows the required format. Download our sample to guide you."
        >
          <figure className="relative aspect-[1/0.27]">
            <Image
              alt="Import Sample"
              fill
              className="object-cover"
              src={"/img/item-sample.png"}
            />
          </figure>
          <div className="flex md:flex-row flex-col gap-3 mt-4">
            <DownloadSampleButton sample="item">
              Download Sample File
            </DownloadSampleButton>
            <WatchVideoDialog
              size="2"
              title="Import Items"
              videoLabel="Watch Video"
              linkEmbed="-Yxr2dTbJnM"
            />
          </div>
        </ImportStep>
        <ImportStep
          className="max-w-[340px]"
          title="2. Review & Adjust Sheet"
          description="Review and adjust mappings before proceeding with the import."
        />
        <ImportStep
          className="max-w-[340px]"
          title="3. Confirm & Import"
          description="Confirm your import settings and mapped fields. Initiate the import process."
        />
      </ol>
    </div>
  );
}

export { ImportItemsSteps };

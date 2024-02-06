import { useState } from "react";
import Image from "next/image";
import { BodySm, HeadingSm } from "../ui/typography";
import { Button } from "../ui/button";
import { cn, sleep } from "@/lib/utils";
import { DownloadIcon, PlayIcon } from "../icons";

function ImportPartiesSteps() {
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
              src={"/img/import-sample-eg.png"}
            />
          </figure>
          <div className="flex gap-x-3 mt-4">
            <DownloadImportPartiesSampleButton />
            <Button iconStart={PlayIcon} size="2" intent="plain">
              Watch Video
            </Button>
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
          description="Confirm your import settings and mapped fields. Initiate the import process.
"
        />
      </ol>
    </div>
  );
}

export { ImportPartiesSteps };

function DownloadImportPartiesSampleButton() {
  const [downloading, setDownloading] = useState(false);

  async function handleDownloadSample() {
    setDownloading(true);
    await sleep(500);
    const link = document.createElement("a");
    link.href = "/img/import-sample.csv";
    link.download = "Sample.csv";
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
    >
      Download Sample File
    </Button>
  );
}

function ImportStep({ className, title, description, children }) {
  return (
    <li className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <HeadingSm as="h3">{title}</HeadingSm>
        <BodySm>{description}</BodySm>
      </div>
      {children}
    </li>
  );
}

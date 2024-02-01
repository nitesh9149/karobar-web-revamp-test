"use client";

import { Button } from "@/components/ui/button";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";
import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";

export default function ImportPartiesPage() {
  return (
    <section className="py-7 px-8">
      <div className="space-y-6">
        <HeadingLg>Import Parties in 3 Steps</HeadingLg>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <ol className="[&>li]:space-y-2 space-y-6 list-decimal">
              <li>
                <HeadingSm as="h3">Verify the format & Import</HeadingSm>
                <BodySm>
                  Ensure your CSV file follows the required format. Download our
                  sample to guide you.
                </BodySm>
                <div>
                  <Button></Button>
                </div>
              </li>
              <li>
                <HeadingSm as="h3">Review & Adjust Sheet</HeadingSm>
                <BodySm>
                  Review and adjust mappings before proceeding with the import.
                </BodySm>
              </li>
              <li>
                <HeadingSm as="h3">Confirm & Import</HeadingSm>
                <BodySm>
                  Confirm your import settings and mapped fields. Initiate the
                  import process.
                </BodySm>
              </li>
            </ol>
          </div>
          <div className="h-full">
            <Dropzone />
          </div>
        </div>
      </div>
    </section>
  );
}

function Dropzone() {
  const onDrop = useCallback((acceptedFiles) => {
    console.log({ acceptedFiles });
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });
  return (
    <div className="h-full" {...getRootProps()}>
      <div className="h-full bg-secondary flex flex-col items-center justify-center rounded-4 p-8 border-dashed border-border border-2">
        <svg
          className="w-10 h-10 mb-4 text-icon-active"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 20 16"
        >
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
          />
        </svg>
        <BodyMd className="mb-2">
          <BodyMd as="span" weight="600">
            Click to upload
          </BodyMd>{" "}
          or drag and drop
        </BodyMd>
        <BodySm>Only excel file upto 500 entries & 10MB is supported.</BodySm>
      </div>
      <input {...getInputProps()} type="file" />
    </div>
  );
}

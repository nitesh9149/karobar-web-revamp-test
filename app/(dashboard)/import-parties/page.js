"use client";
import { ImportIcon, InfoCircledIcon } from "@/components/icons";
import { ImportPartiesSteps } from "@/components/import-parties/import-parties-steps";
import { PartiesDropzone } from "@/components/import-parties/parties-dropzone";
import { Button, ButtonLink } from "@/components/ui/button";
import React, { Fragment, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import {
  PartiesToImportTable,
  PartiesWithErrorTable,
} from "@/components/import-parties/parties-table";
import {
  DialogContent,
  Dialog,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { sleep } from "@/lib/utils";
import { Page, PageActions, PageHeader } from "@/components/ui/page";

const receivablePayableOptions = ["To Receive", "To Give"];
const types = ["Customer", "Supplier"];
export const columns = [
  "Party Name",
  "Number",
  "Type",
  "Opening Balance",
  "Recievable/Payable",
  "Address",
];

const tabOptions = [
  {
    label: "Parties to Import",
    value: "partiesToImport",
  },
  {
    label: "Parties With Error",
    value: "partiesWithError",
  },
];

const missingErrorMessage = {
  "Party Name": "Party Name is Missing",
  Number: "Party Phone Number is Missing",
  Type: "Party Type is Missing",
  "Opening Balance": "Opening Balance is Missing",
  "Recievable/Payable": "Recievable/Payable is Missing",
};

const typeCastingErrorMessage = {
  Number: "Error on Party Phone Number",
  Type: "Error on Party Type",
  "Opening Balance": "Error on Opening Balance",
  "Recievable/Payable": "Error on Recievable/Payable",
};

const alreadyExistErrorMessage = {
  "Party Name": "Parties with same name Already Exist",
  Number: "Parties with same number Already Exist",
};

export default function ImportPartiesPage() {
  const [data, setData] = useState([]);
  const partiesToImport = [];
  const partiesWithError = [];

  const cache = {
    "Party Name": [],
    Number: [],
  };

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };

    columns.forEach((column) => {
      const cell = modifiedRow[column];
      if (column !== "Address" && !cell) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Missing",
          message: missingErrorMessage[column],
          [column]: cell,
        };
      } else if (column === "Number" || column === "Party Name") {
        const alreadyExist = cache[column].includes(cell);
        if (alreadyExist) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell,
            message: alreadyExistErrorMessage[column],
            [column]: cell,
          };
        } else {
          if (column === "Number") {
            if (Number.isNaN(Number(cell))) {
              error = true;
              modifiedRow[column] = {
                type: "error",
                title: "Error",
                message: typeCastingErrorMessage[column],
                [column]: cell,
              };
            } else {
              cache[column].push(cell);
            }
          } else {
            cache[column].push(cell);
          }
        }
      } else if (column === "Type" || column === "Recievable/Payable") {
        if (
          (column === "Type" && !types.includes(cell)) ||
          (column === "Recievable/Payable" &&
            !receivablePayableOptions.includes(cell))
        ) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        }
      } else if (column === "Opening Balance") {
        if (Number.isNaN(Number(cell))) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        }
      }
    });

    if (error) {
      partiesWithError.push(modifiedRow);
    } else {
      partiesToImport.push(modifiedRow);
    }
  });

  function deleteDataRow(id) {
    const filteredData = data.filter((row) => row.id !== id);
    setData(filteredData);
  }

  return (
    <Page>
      {!!data.length ? (
        <Fragment>
          <PageHeader back title="Confirm Import Parties">
            <PageActions>
              <ImportPartiesButton noOfErrors={partiesWithError.length} />
            </PageActions>
          </PageHeader>
          <div>
            <Tabs defaultValue={tabOptions[0].value}>
              <TabsList>
                {tabOptions.map(({ label, value }) => (
                  <TabsTrigger key={label} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="mt-6 w-full">
                <TabsContent value={tabOptions[0].value}>
                  <PartiesToImportTable
                    deleteDataRow={deleteDataRow}
                    partiesToImport={partiesToImport}
                  />
                </TabsContent>
                <TabsContent value={tabOptions[1].value}>
                  <PartiesWithErrorTable
                    deleteDataRow={deleteDataRow}
                    partiesWithError={partiesWithError}
                  />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <PageHeader back title="Import Parties in 3 Steps" />
          <div className="mt-6 grid md:grid-cols-2 gap-8">
            <ImportPartiesSteps />
            <PartiesDropzone data={data} setData={setData} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

function ImportPartiesButton({ noOfErrors }) {
  const [openUploadParty, setOpenUploadParty] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLoading() {
    setLoading(true);
    await sleep(1500);
    setLoading(false);
    setOpenUploadParty(false);
    setShowSuccess(true);
  }
  return (
    <>
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="text-center flex flex-col items-center max-w-md">
          <figure className="mt-14 w-56 aspect-square"></figure>
          <DialogTitle className="mb-1.5 pr-0">
            150 Parties Imported 🎉
          </DialogTitle>
          <DialogDescription>
            Congratulations! Your parties have been successfully imported.
            You&apos;re now ready to manage your data efficiently.
          </DialogDescription>
          <DialogFooter className="justify-center">
            <ButtonLink href="/parties" size="2">
              Go to Parties
            </ButtonLink>
            <ButtonLink href="/" size="2" intent="outline">
              Back to Dashboard
            </ButtonLink>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openUploadParty} onOpenChange={setOpenUploadParty}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            Import Parties
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Confirm Import Parties</DialogTitle>
            <DialogDescription>
              Are you sure you want to import 123 parties?
            </DialogDescription>
          </DialogHeader>
          <div className="relative overflow-hidden flex items-center gap-2 px-4 mt-4 py-5  h-14 rounded-1 bg-surface-error before:contents-[''] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-fill-error-active ">
            <span className="text-icon-error">
              <InfoCircledIcon />
            </span>
            <span className="text-error-active">
              You have still {noOfErrors} error parties data.
            </span>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline">Correct Errors</Button>
            </DialogClose>
            <Button disabled={loading} onClick={handleLoading} intent="primary">
              Upload Anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

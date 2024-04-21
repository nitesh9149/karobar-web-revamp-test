import { ImportPartiesSteps } from "@/components/import-data/parties/import-parties-steps";
import React, { Fragment, useCallback, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import { PartiesTable } from "@/components/import-data/parties/parties-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { PARTIES, ImportButton } from "@/components/import-data/import-btn";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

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

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.id !== id);
    setData(filteredData);
  }

  const populate = useCallback((data) => {
    setData(data);
  }, []);

  return (
    <Page>
      {!!data.length ? (
        <Fragment>
          <PageHeader back title="Confirm Import Parties">
            <PageActions>
              <ImportButton
                type={PARTIES}
                noOfImports={partiesToImport.length}
                noOfErrors={partiesWithError.length}
              />
            </PageActions>
          </PageHeader>
          <Tabs className="mt-7" defaultValue={tabOptions[0].value}>
            <TabsList>
              {tabOptions.map(({ label, value }) => (
                <TabsTrigger key={label} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-6 w-full">
              <TabsContent value={tabOptions[0].value}>
                <PartiesTable deleteRow={deleteRow} data={partiesToImport} />
              </TabsContent>
              <TabsContent value={tabOptions[1].value}>
                <PartiesTable deleteRow={deleteRow} data={partiesWithError} />
              </TabsContent>
            </div>
          </Tabs>
        </Fragment>
      ) : (
        <Fragment>
          <PageHeader back title="Import Parties in 3 Steps" />
          <div className="mt-6 grid md:grid-cols-2 gap-8">
            <ImportPartiesSteps />
            <CsvDropzone populate={populate} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(ImportPartiesPage);

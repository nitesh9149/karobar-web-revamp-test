import { ImportPartiesSteps } from "@/components/import-data/parties/import-parties-steps";
import React, { Fragment, useCallback, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import { PartiesTable } from "@/components/import-data/parties/parties-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  CsvDropzone,
  partyColumnMap,
  renameColumns,
} from "@/components/import-data/csv-dropzone";
import { PARTIES, ImportButton } from "@/components/import-data/import-btn";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

const receivablePayableOptions = ["Receivable", "Payable"];
const types = ["Customer", "Supplier"];
export const columns = [
  "Party Name",
  "Phone Number",
  "Customer/Supplier",
  "Opening Balance",
  "Receivable/Payable",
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
  "Customer/Supplier": "Party Type is Missing",
  "Opening Balance": "Opening Balance is Missing",
};

const typeCastingErrorMessage = {
  "Phone Number": "Error on Party Phone Number",
  "Customer/Supplier": "Error on Party Type",
  "Opening Balance": "Error on Opening Balance",
  "Receivable/Payable": "Error on Receivable/Payable",
};

const alreadyExistErrorMessage = {
  "Party Name": "Parties with same name Already Exist",
  "Phone Number": "Parties with same number Already Exist",
};

export default function ImportPartiesPage() {
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const partiesToImport = [];
  const partiesWithError = [];

  const cache = {
    "Party Name": [],
    "Phone Number": [],
  };

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };
    const errorEntry = errors.find(
      (error) => parseInt(Object.keys(error)[0]) === row.id
    );
    if (errorEntry) {
      const errorDetails = errorEntry[row.id];
      for (const column in errorDetails) {
        const columnKey = Object.keys(partyColumnMap).find(
          (key) => partyColumnMap[key] === column
        );
        if (columnKey && modifiedRow[columnKey]) {
          error = true;
          modifiedRow[columnKey] = {
            type: "error",
            title: modifiedRow[columnKey],
            message: errorDetails[column].join(", "),
            [columnKey]: modifiedRow[columnKey],
          };
        }
      }
    }
    columns.forEach((column) => {
      const cell = modifiedRow[column];
      if (cell && cell.type === "error") {
        return;
      }
      if (!cell) {
        console.log("check", cell, row.id);
        //these are required rows so if empty missing message is shown
        if (column === "Party Name" || column === "Customer/Supplier") {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Missing",
            message: missingErrorMessage[column],
            [column]: cell,
          };
        }
        //if phone number exists, or party name check if they are duplicated
      } else if (
        (column === "Phone Number" && cell) ||
        column === "Party Name"
      ) {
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
          if (column === "Phone Number" && cell) {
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
      } else if (
        column === "Customer/Supplier" ||
        column === "Receivable/Payable"
      ) {
        if (
          (column === "Customer/Supplier" && !types.includes(cell)) ||
          (column === "Receivable/Payable" &&
            cell &&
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
        console.log("out-data", row.id, cell);
        if (Number.isNaN(Number(cell))) {
          console.log("cell", cell, row.id);
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        } else {
          console.log("cell", row.id, cell, cell.toFixed(2));
          modifiedRow[column] = parseFloat(cell.toFixed(2));
        }
      }
    });
    //set opening balance to 0 by default, backend doesn't accept empty string
    if (!modifiedRow?.["Opening Balance"]) {
      modifiedRow["Opening Balance"] = 0;
    }

    if (error) {
      partiesWithError.push(modifiedRow);
    } else {
      partiesToImport.push(modifiedRow);
    }
  });

  console.log("Data", data);

  function updateRow(rowId, value) {
    const modifiedData = data.map((row) =>
      row.id === rowId ? { id: rowId, ...value } : row
    );
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== rowId
    );
    setErrors(updatedErrors);
    setData(modifiedData);
  }

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.id !== id);
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== id
    );
    setErrors(updatedErrors);
    setData(filteredData);
  }

  const populate = useCallback((data, errors) => {
    setData(data);
    setErrors(errors);
  }, []);

  return (
    <Page>
      {!!data.length ? (
        <Fragment>
          <PageHeader back title="Confirm Import Parties">
            <PageActions>
              <ImportButton
                type={PARTIES}
                data={renameColumns(partiesToImport, partyColumnMap)}
                noOfImports={partiesToImport.length}
                noOfErrors={partiesWithError.length}
                populate={populate}
              />
            </PageActions>
          </PageHeader>
          <Tabs className="mt-7" defaultValue={tabOptions[0].value}>
            <TabsList>
              {tabOptions.map(({ label, value }) => (
                <TabsTrigger key={label} value={value}>
                  {label} (
                  {value === "partiesWithError"
                    ? partiesWithError.length
                    : partiesToImport.length}
                  )
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-6 w-full">
              <TabsContent value={tabOptions[0].value}>
                <PartiesTable
                  deleteRow={deleteRow}
                  updateRow={updateRow}
                  data={partiesToImport}
                />
              </TabsContent>
              <TabsContent value={tabOptions[1].value}>
                <PartiesTable
                  deleteRow={deleteRow}
                  updateRow={updateRow}
                  data={partiesWithError}
                />
              </TabsContent>
            </div>
          </Tabs>
        </Fragment>
      ) : (
        <Fragment>
          <PageHeader back title="Import Parties in 3 Steps" />
          <div className="mt-6 grid md:grid-cols-2 gap-8">
            <ImportPartiesSteps />
            <CsvDropzone type={PARTIES} populate={populate} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(ImportPartiesPage);

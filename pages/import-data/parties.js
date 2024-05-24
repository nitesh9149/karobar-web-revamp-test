import { ImportPartiesSteps } from "@/components/import-data/parties/import-parties-steps";
import React, { Fragment, useCallback, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import { PartiesTable } from "@/components/import-data/parties/parties-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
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
  // "Phone Number": "Party Phone Number is Missing",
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
// Function to rename columns in the data before submitting
const renameColumns = (data, columnMap) => {
  const submitData = data.map((row, i) => {
    const newRow = {};
    for (const oldKey in row) {
      const newKey = columnMap[oldKey] || oldKey;
      newRow[newKey] = row[oldKey];
    }
    newRow.local_id = i;
    if (newRow.party_type) {
      newRow.party_type = newRow.party_type.toLowerCase();
    }
    if (
      newRow.opening_balance &&
      newRow.balance_type &&
      newRow.balance_type === "Payable"
    ) {
      newRow.opening_balance = 0 - newRow.opening_balance;
    }
    return newRow;
  });
  return submitData;
};

export const partyColumnMap = {
  "Party Name": "name",
  "Phone Number": "phone_number",
  "Customer/Supplier": "party_type",
  "Opening Balance": "opening_balance",
  Address: "address",
  "Receivable/Payable": "balance_type",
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

  console.log("data", data);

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
        if (columnKey) {
          error = true;
          modifiedRow[columnKey] = {
            type: "error",
            title: "Error",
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
      if (
        column !== "Address" &&
        column !== "Receivable/Payable" &&
        column !== "Phone Number" &&
        !cell
      ) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Missing",
          message: missingErrorMessage[column],
          [column]: cell,
        };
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

  function updateRow(rowId, value) {
    const modifiedData = [...data];
    const rowIndex = modifiedData.findIndex((row) => row.id === rowId);
    modifiedData[rowIndex] = { ...modifiedData[rowIndex], ...value };
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== rowIndex
    );
    setErrors(updatedErrors);
    setData(modifiedData);
  }

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.id !== id);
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
            <CsvDropzone populate={populate} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(ImportPartiesPage);

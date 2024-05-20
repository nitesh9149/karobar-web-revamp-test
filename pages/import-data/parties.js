import { ImportPartiesSteps } from "@/components/import-data/parties/import-parties-steps";
import React, { Fragment, useCallback, useEffect, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import { PartiesTable } from "@/components/import-data/parties/parties-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { PARTIES, ImportButton } from "@/components/import-data/import-btn";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

const receivablePayableOptions = ["To Receive", "To Give"];
const types = ["customer", "supplier"];
export const columns = [
  "Name",
  "Phone Number",
  "Party Type",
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
  Name: "Party Name is Missing",
  "Phone Number": "Party Phone Number is Missing",
  "Party Type": "Party Type is Missing",
  "Opening Balance": "Opening Balance is Missing",
  "Receivable/Payable": "Receivable/Payable is Missing",
};

const typeCastingErrorMessage = {
  "Phone Number": "Error on Party Phone Number",
  "Party Type": "Error on Party Type",
  "Opening Balance": "Error on Opening Balance",
  "Receivable/Payable": "Error on Receivable/Payable",
};

const alreadyExistErrorMessage = {
  Name: "Parties with same name Already Exist",
  "Phone Number": "Parties with same number Already Exist",
};

// Function to rename columns in the data
const renameColumns = (data, columnMap) => {
  return data.map((row, i) => {
    let newRow = {};
    for (let key in row) {
      if (columnMap.hasOwnProperty(key)) {
        newRow[columnMap[key]] = row[key];
      } else {
        newRow[key] = row[key]; // Keep the original key if not in the map
      }
      newRow.local_id = i;
      if (
        newRow.hasOwnProperty("openingBalance") &&
        row["Receivable/Payable"] === "To Receive"
      ) {
        newRow["openingBalance"] = -Math.abs(newRow["openingBalance"]);
      }
      // Remove Receivable/Payable column
      delete newRow["Receivable/Payable"];
    }
    return newRow;
  });
};

const partyColumnMap = {
  Name: "name",
  "Phone Number": "phone_number",
  "Party Type": "party_type",
  "Opening Balance": "opening_balance",
  Address: "address",
};

export default function ImportPartiesPage() {
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const partiesToImport = [];
  const partiesWithError = [];

  const cache = {
    Name: [],
    "Phone Number": [],
  };

  data.forEach((row, i) => {
    let error = false;
    let modifiedRow = { ...row };
    const errorEntry = errors.find(
      (error) => parseInt(Object.keys(error)[0]) === i
    );
    if (errorEntry) {
      const errorDetails = errorEntry[i];
      for (const column in errorDetails) {
        const columnKey = Object.keys(partyColumnMap).find(
          (key) => partyColumnMap[key] === column
        );
        if (columnKey) {
          row[columnKey] = {
            type: "error",
            title: "Error",
            message: errorDetails[column].join(", "),
            [columnKey]: row[columnKey],
          };
        }
      }
      columns.forEach((column, i) => {
        const cell = modifiedRow[column];
        if (column !== "Address" && !cell) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Missing",
            message: missingErrorMessage[column],
            [column]: cell,
          };
        } else if (column === "Phone Number" || column === "Name") {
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
            if (column === "Phone Number") {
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
        } else if (column === "Party Type" || column === "Receivable/Payable") {
          if (
            (column === "Party Type" && !types.includes(cell)) ||
            (column === "Receivable/Payable" &&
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
    }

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
    setData(modifiedData);
  }

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.id !== id);
    setData(filteredData);
  }

  const populate = useCallback((data) => {
    setData(data);
  }, []);

  // useEffect(() => {
  //   if (errors.length > 0) {
  //     const updatedData = data.map((row, rowIndex) => {
  //       const errorEntry = errors.find(
  //         (error) => parseInt(Object.keys(error)[0]) === rowIndex
  //       );
  //       if (errorEntry) {
  //         const errorDetails = errorEntry[rowIndex];
  //         for (const column in errorDetails) {
  //           const columnKey = Object.keys(partyColumnMap).find(
  //             (key) => partyColumnMap[key] === column
  //           );
  //           if (columnKey) {
  //             row[columnKey] = {
  //               type: "error",
  //               title: "Error",
  //               message: errorDetails[column].join(", "),
  //               [columnKey]: row[columnKey],
  //             };
  //           }
  //         }
  //       }
  //       return row;
  //     });
  //     setData(updatedData);
  //   }
  // }, [errors, data]);

  return (
    <Page>
      {!!data.length ? (
        <Fragment>
          <PageHeader back title="Confirm Import Parties">
            <PageActions>
              <ImportButton
                type={PARTIES}
                handleErrors={(value) => setErrors(value)}
                data={renameColumns(data, partyColumnMap)}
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

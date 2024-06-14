import {
  CsvDropzone,
  itemColumnMap,
  renameColumns,
} from "@/components/import-data/csv-dropzone";
import { ImportButton, ITEMS } from "@/components/import-data/import-btn";
import { ImportItemsSteps } from "@/components/import-data/items/import-items-steps";
import { ItemsTable } from "@/components/import-data/items/items-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Fragment, useCallback, useState } from "react";

const tabOptions = [
  {
    label: "Items to Import",
    value: "itemsToImport",
  },
  {
    label: "Items With Error",
    value: "itemsWithError",
  },
];

export const columns = [
  "Item Name",
  "Category",
  "Sales Price",
  "Purchase Price",
  "Opening Stock",
  "Low Stock",
  "Item Code",
  "Remarks",
];

const alreadyExistErrorMessage = {
  "Item Name": "Items with the same name Already Exist",
  "Item Code": "Item's with the same code Already Exist",
};

export default function ImportItemsPage() {
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const itemsToImport = [];
  const itemsWithError = [];

  const cache = {
    "Item Name": [],
    "Item Code": [],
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
        const columnKey = Object.keys(itemColumnMap).find(
          (key) => itemColumnMap[key] === column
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
      if (!cell && (column === "Item Name" || column === "Category")) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Missing",
          message: `${column} is Missing`,
          [column]: cell,
        };
      } else if (cell && (column === "Item Name" || column === "Item Code")) {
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
          cache[column].push(cell);
        }
      } else if (
        (column === "Sales Price" ||
          column === "Purchase Price" ||
          column === "Opening Stock" ||
          column === "Low Stock") &&
        cell &&
        Number.isNaN(Number(cell))
      ) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Error",
          message: `Error on ${column}`,
          [column]: cell,
        };
      }
    });
    if (!modifiedRow?.["Low Stock"]) {
      modifiedRow["Low Stock"] = 0;
    }
    if (!modifiedRow?.["Opening Stock"]) {
      modifiedRow["Opening Stock"] = 0;
    }
    if (!modifiedRow?.["Sales Price"]) {
      modifiedRow["Sales Price"] = 0;
    }
    if (!modifiedRow?.["Purchase Price"]) {
      modifiedRow["Purchase Price"] = 0;
    }
    if (error) {
      itemsWithError.push(modifiedRow);
    } else {
      itemsToImport.push(modifiedRow);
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
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== id
    );
    const deleteError = errors?.find(
      (error) => parseInt(Object.keys(error)[0]) === id
    );
    console.log("deleteError", deleteError);
    console.log("deleteError", updatedErrors);
    setData(filteredData);
    setErrors(updatedErrors);
  }

  const populate = useCallback((data, error) => {
    setData(data);
    setErrors(error);
  }, []);

  return (
    <Page>
      {!!data.length ? (
        <Fragment>
          <PageHeader back title="Confirm Import Items">
            <PageActions>
              <ImportButton
                type={ITEMS}
                data={renameColumns(itemsToImport, itemColumnMap)}
                noOfImports={itemsToImport.length}
                noOfErrors={itemsWithError.length}
                populate={populate}
              />
            </PageActions>
          </PageHeader>
          <Tabs className="mt-7" defaultValue={tabOptions[0].value}>
            <TabsList>
              {tabOptions.map(({ label, value }) => (
                <TabsTrigger key={value} value={value}>
                  {label} (
                  {value === "itemsWithError"
                    ? itemsWithError.length
                    : itemsToImport.length}
                  )
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-6">
              <TabsContent value={tabOptions[0].value}>
                <ItemsTable
                  data={itemsToImport}
                  deleteRow={deleteRow}
                  updateRow={updateRow}
                />
              </TabsContent>
              <TabsContent value={tabOptions[1].value}>
                <ItemsTable
                  data={itemsWithError}
                  deleteRow={deleteRow}
                  updateRow={updateRow}
                />
              </TabsContent>
            </div>
          </Tabs>
        </Fragment>
      ) : (
        <Fragment>
          <PageHeader back title="Import Items in 3 Steps" />
          <div className="mt-6 grid md:grid-cols-2 gap-8">
            <ImportItemsSteps />
            <CsvDropzone populate={populate} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(ImportItemsPage);

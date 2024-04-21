import { CsvDropzone } from "@/components/import-data/csv-dropzone";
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
  const itemsToImport = [];
  const itemsWithError = [];

  const cache = {
    "Item Name": [],
    "Item Code": [],
  };

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };

    columns.forEach((column) => {
      const cell = modifiedRow[column];
      if (!cell && column !== "Item Code" && column !== "Remarks") {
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
    if (error) {
      itemsWithError.push(modifiedRow);
    } else {
      itemsToImport.push(modifiedRow);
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
          <PageHeader back title="Confirm Import Items">
            <PageActions>
              <ImportButton
                type={ITEMS}
                noOfImports={itemsToImport.length}
                noOfErrors={itemsWithError.length}
              />
            </PageActions>
          </PageHeader>
          <Tabs className="mt-7" defaultValue={tabOptions[0].value}>
            <TabsList>
              {tabOptions.map(({ label, value }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-6">
              <TabsContent value={tabOptions[0].value}>
                <ItemsTable data={itemsToImport} deleteRow={deleteRow} />
              </TabsContent>
              <TabsContent value={tabOptions[1].value}>
                <ItemsTable data={itemsWithError} deleteRow={deleteRow} />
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

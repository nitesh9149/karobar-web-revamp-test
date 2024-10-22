import { CancelEditDialog } from "@/components/import-data/cancel-edit-dialog";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { ImportButton, ITEMS } from "@/components/import-data/import-btn";
import { ImportItemsSteps } from "@/components/import-data/items/import-items-steps";
import { ItemsTable } from "@/components/import-data/items/items-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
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

const alreadyExistErrorMessage = {
  name: "Item name already exists.",
  code: "Item code already exists.",
};

const missingErrorMessage = {
  name: "Item Name is Missing.",
  category: "Category Name is Missing.",
  code: "Item Code is Missing.",
};

const typeCastingErrorMessage = {
  sales_price: "Error on Sales Price",
  purchase_price: "Error on Purchase Price",
  low_stock: "Error on Low Stock",
  opening_stock: "Error on Opening Stock",
};

export default function ImportItemsPage() {
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const itemsToImport = [];
  const itemsWithError = [];

  const cache = {
    name: [],
    code: [],
  };

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };
    const errorEntry = errors.find(
      (error) => parseInt(Object.keys(error)[0]) === row.local_id
    )?.[row.local_id];

    for (const column in row) {
      const cell = modifiedRow[column];
      if (errorEntry?.[column]) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: cell ? cell : "Missing",
          message: !cell
            ? missingErrorMessage[column]
            : errorEntry[column]?.[0],
          [column]: modifiedRow[column],
        };
      } else if (!cell && (column === "name" || column === "category")) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Missing",
          message: `${column === "name" ? "Item Name" : "Category"} is Missing`,
          [column]: cell,
        };
      } else if ((cell && column === "name") || (cell && column === "code")) {
        const trimmedCell = cell?.toString().toLowerCase().replace(/\s+/g, "");
        const alreadyExist = cache[column].includes(trimmedCell);
        if (alreadyExist) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: alreadyExistErrorMessage[column],
            [column]: cell,
          };
        } else {
          cache[column].push(trimmedCell);
        }
      } else if (
        column === "sales_price" ||
        column === "purchase_price" ||
        column === "opening_stock" ||
        column === "low_stock"
      ) {
        if (cell && Number.isNaN(Number(cell))) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        } else if (cell && cell < 0) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: "This field cannot be negative.",
            [column]: cell,
          };
        }
      }
    }
    if (error) {
      itemsWithError.push(modifiedRow);
    } else {
      itemsToImport.push(modifiedRow);
    }
  });

  function updateRow(rowId, value) {
    const modifiedData = data.map((row) =>
      row.local_id === rowId ? { local_id: rowId, ...value } : row
    );
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== rowId
    );
    setErrors(updatedErrors);
    setData(modifiedData);
  }

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.local_id !== id);
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== id
    );
    setErrors(updatedErrors);
    setData(filteredData);
  }

  const populate = useCallback((data, error) => {
    setData(data);
    setErrors(error);
  }, []);

  return (
    <>
      <NextSeo title="Import Items" />
      <Page>
        {!!data.length ? (
          <Fragment>
            <div className="gap-x-3 flex items-center">
              <CancelEditDialog
                onBack={() => {
                  setData([]);
                  setErrors([]);
                }}
              />
              <HeadingLg>Confirm Import Items</HeadingLg>
              <PageActions>
                <ImportButton
                  type={ITEMS}
                  data={itemsToImport}
                  noOfImports={itemsToImport.length}
                  noOfErrors={itemsWithError.length}
                  populate={populate}
                />
              </PageActions>
            </div>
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
                    errors={errors}
                    isError
                  />
                </TabsContent>
              </div>
            </Tabs>
          </Fragment>
        ) : (
          <Fragment>
            <PageHeader title="Import Items in 3 Steps" />
            <div className="mt-6 grid md:grid-cols-2 gap-8">
              <ImportItemsSteps />
              <CsvDropzone populate={populate} />
            </div>
          </Fragment>
        )}
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ImportItemsPage, "import_bulk");

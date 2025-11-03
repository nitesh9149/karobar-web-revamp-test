import { CancelEditDialog } from "@/components/import-data/cancel-edit-dialog";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { ImportButton, ITEMS } from "@/components/import-data/import-btn";
import { ImportItemsSteps } from "@/components/import-data/items/import-items-steps";
import { ItemsTable } from "@/components/import-data/items/items-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { HeadingLg } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Fragment, useCallback, useState } from "react";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

const tabOptions = [
  {
    label: "itemsToImport",
    value: "itemsToImport",
  },
  {
    label: "itemsWithError",
    value: "itemsWithError",
  },
];

const alreadyExistErrorMessage = {
  name: "itemNameAlreadyExists",
  code: "itemCodeAlreadyExists",
};

const missingErrorMessage = {
  name: "itemNameIsMissing",
  category: "categoryNameIsMissing",
  code: "itemCodeIsMissing",
};

const typeCastingErrorMessage = {
  sales_price: "erroronSalesPrice",
  purchase_price: "errorOnPurchasePrice",
  low_stock: "errorOnLowStock",
  opening_stock: "errorOnOpeningStock",
};

export default function ImportItemsPage() {
  const { t } = useTranslation();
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
      (error) => parseInt(Object.keys(error)[0]) === row.local_id,
    )?.[row.local_id];

    for (const column in row) {
      const cell = modifiedRow[column];
      if (errorEntry?.[column]) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: cell ? cell : t("missing"),
          message: !cell
            ? missingErrorMessage[column]
            : errorEntry[column]?.[0],
          [column]: modifiedRow[column],
        };
      } else if (!cell && (column === "name" || column === "category")) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: t("name"),
          message: t(
            column === "name" ? "itemNameIsMissing" : "categoryNameIsMissing",
          ),
          [column]: cell,
        };
      } else if ((cell && column === "name") || (cell && column === "code")) {
        const trimmedCell = cell?.toString().toLowerCase().replace(/\s+/g, "");
        const alreadyExist = cache[column].includes(trimmedCell);
        if (alreadyExist) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || t("error"),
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
            title: cell || t("error"),
            message: t(typeCastingErrorMessage[column]),
            [column]: cell,
          };
        } else if (cell && cell < 0) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: `${t("thisFieldCantBeNegative")}.`,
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
      row.local_id === rowId ? { local_id: rowId, ...value } : row,
    );
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== rowId,
    );
    setErrors(updatedErrors);
    setData(modifiedData);
  }

  function deleteRow(id) {
    const filteredData = data.filter((row) => row.local_id !== id);
    const updatedErrors = errors.filter(
      (error) => parseInt(Object.keys(error)[0]) !== id,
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
      <NextSeo title="importItems" />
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
              <HeadingLg>{t("confirmImportItems")}</HeadingLg>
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
                    {t(label)} (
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
                    isError
                    errors={errors}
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
            <PageHeader title="importItemsIn3Steps" />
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

DashboardLayoutWrapper(ImportItemsPage);

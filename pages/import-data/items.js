import { CancelEditDialog } from "@/components/import-data/cancel-edit-dialog";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { ImportButton, ITEMS } from "@/components/import-data/import-btn";
import { ImportItemsSteps } from "@/components/import-data/items/import-items-steps";
import { ItemsTable } from "@/components/import-data/items/items-table";
import {
  translateItemImportError,
  validateItemRow,
} from "@/components/import-data/items/item-import-validation";
import { useUserCountry } from "@/hooks/use-user-country";
import { useBusinessStore } from "@/stores/business";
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

//these columns show the cell value as the error title, the rest show "Error"
//(or "Missing" when the cell is empty)
const valueTitleColumns = ["name", "primary_unit", "secondary_unit"];

export default function ImportItemsPage() {
  const { t } = useTranslation();
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const itemsToImport = [];
  const itemsWithError = [];

  //same digit and decimal limits as the price and quantity inputs
  const country = useUserCountry();
  const quantityDecimalPlaces = useBusinessStore(
    (state) => state.settings?.inventorySettings?.decimalPlaces,
  );
  const validationOptions = {
    amountLength: country?.amountLength,
    quantityDecimalPlaces,
    showHSCode: country?.showHSCode,
  };

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };
    const errorEntry = errors?.find(
      (error) => parseInt(Object.keys(error)[0]) === row.local_id,
    )?.[row.local_id];

    const rowValidationErrors = validateItemRow(row, validationOptions);

    for (const column in row) {
      const cell = row[column];
      const backendMessage = errorEntry?.[column]?.[0];
      const validationError = rowValidationErrors[column];
      if (!backendMessage && !validationError) continue;

      error = true;
      const isCellEmpty = cell === "" || cell === null || cell === undefined;
      //frontend checks take precedence since they match the input limits
      //(e.g. 8 integer digits instead of the backend's generic "15 digits in
      //total"), backend messages cover the rest like existing item name/code
      const kind = validationError
        ? validationError.kind
        : valueTitleColumns.includes(column)
          ? "value"
          : "error";
      const translatedError =
        validationError && translateItemImportError(t, validationError);

      modifiedRow[column] = {
        type: "error",
        title:
          kind === "missing" || isCellEmpty
            ? t("missing")
            : kind === "value"
              ? cell
              : t("error"),
        message: translatedError ? translatedError.message : backendMessage,
        formMessage: translatedError
          ? translatedError.formMessage
          : backendMessage,
        [column]: cell,
      };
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
    setErrors(error ?? []);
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

import { ImportPartiesSteps } from "@/components/import-data/parties/import-parties-steps";
import React, { Fragment, useCallback, useState } from "react";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tabs } from "@radix-ui/react-tabs";
import { PartiesTable } from "@/components/import-data/parties/parties-table";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { PARTIES, ImportButton } from "@/components/import-data/import-btn";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { HeadingLg } from "@/components/ui/typography";
import { CancelEditDialog } from "@/components/import-data/cancel-edit-dialog";
import { useTranslation } from "next-i18next";

export const balanceTypes = ["receivable", "payable"];
export const partyTypes = ["customer", "supplier"];

const tabOptions = [
  {
    label: "partiesToImport",
    value: "partiesToImport",
  },
  {
    label: "partiesWithError",
    value: "partiesWithError",
  },
];

const missingErrorMessage = {
  name: "Party Name is Missing",
  party_type: "Party Type is Missing",
  opening_balance: "opening Balance is Missing",
};

const typeCastingErrorMessage = {
  phone_number: "Error on Party Phone Number",
  party_type: "Error on Party Type",
  opening_balance: "Error on Opening balance",
  balance_type: "Error on Balance Type",
};

const alreadyExistErrorMessage = {
  name: "Party name already exists.",
  phone_number: "Party phone number already exists.",
};

export default function ImportPartiesPage() {
  const { t } = useTranslation();
  const [data, setData] = useState([]);
  const [errors, setErrors] = useState([]);
  const partiesToImport = [];
  const partiesWithError = [];

  const cache = {
    name: [],
    phone_number: [],
  };

  data.forEach((row) => {
    let error = false;
    // Make a copy of original row so we can mutate it without causing any bugs
    let modifiedRow = { ...row };

    const errorEntry = errors.find(
      (error) => parseInt(Object.keys(error)[0]) === row.local_id,
    )?.[row.local_id];

    for (const column in row) {
      const cell = modifiedRow[column];

      if (errorEntry?.[column]) {
        error = true;
        console.log({
          type: "error",
          title: cell ? cell : "Missing",
          message: !cell
            ? missingErrorMessage[column]
            : errorEntry[column]?.[0],
          [column]: modifiedRow[column],
        });
        modifiedRow[column] = {
          type: "error",
          title: cell ? cell : "Missing",
          message: !cell
            ? missingErrorMessage[column]
            : errorEntry[column]?.[0],
          [column]: modifiedRow[column],
        };
      } else if (!cell) {
        //these are required rows so if empty missing message is shown
        if (column === "name" || column === "party_type") {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Missing",
            message: missingErrorMessage[column],
            [column]: cell,
          };
        }
        //if name exists,check if they are duplicated
      } else if (cell && column === "name") {
        const trimmedCell = cell.toString().toLowerCase().replace(/\s+/g, "");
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
      } else if (column === "phone_number" && cell) {
        if (Number.isNaN(Number(cell))) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        }
      } else if (column === "party_type" || column === "balance_type") {
        if (
          (column === "party_type" &&
            !partyTypes.includes(cell?.toLowerCase())) ||
          (column === "balance_type" &&
            cell &&
            !balanceTypes.includes(cell?.toLowerCase()))
        ) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: cell || "Error",
            message: cell
              ? `"${cell}" is not a  valid choice.`
              : typeCastingErrorMessage[column],
            [column]: cell,
          };
        }
      } else if (column === "opening_balance") {
        if (Number.isNaN(Number(cell))) {
          error = true;
          modifiedRow[column] = {
            type: "error",
            title: "Error",
            message: typeCastingErrorMessage[column],
            [column]: cell,
          };
        } else if (cell < 0) {
          // modifiedRow[column] = Math.abs(cell);
          modifiedRow["balance_type"] = "payable";
        }
      }
    }
    if (error) {
      partiesWithError.push(modifiedRow);
    } else {
      partiesToImport.push(modifiedRow);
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

  const populate = useCallback((data, errors) => {
    setData(data);
    setErrors(errors);
  }, []);

  return (
    <>
      <NextSeo title={t("importParties")} />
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
              <HeadingLg>{t("confirmImportParties")}</HeadingLg>
              <PageActions>
                <ImportButton
                  type={PARTIES}
                  data={partiesToImport}
                  noOfImports={partiesToImport.length}
                  noOfErrors={partiesWithError.length}
                  populate={populate}
                />
              </PageActions>
            </div>
            <Tabs className="mt-7" defaultValue={tabOptions[0].value}>
              <TabsList>
                {tabOptions.map(({ label, value }) => (
                  <TabsTrigger key={label} value={value}>
                    {t(label)} (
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
                    errors={errors}
                    isError
                  />
                </TabsContent>
              </div>
            </Tabs>
          </Fragment>
        ) : (
          <Fragment>
            <PageHeader title={t("importPartiesIn3Steps")} />
            <div className="mt-6 grid md:grid-cols-2 gap-8">
              <ImportPartiesSteps />
              <CsvDropzone type={PARTIES} populate={populate} />
            </div>
          </Fragment>
        )}
      </Page>
    </>
  );
}

DashboardLayoutWrapper(ImportPartiesPage);

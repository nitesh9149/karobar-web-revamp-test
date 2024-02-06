"use client";
import React, { Fragment, useCallback, useState } from "react";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Button } from "@/components/ui/button";
import { EditIcon, TrashIcon } from "@/components/icons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TabsContent } from "@radix-ui/react-tabs";
import { ImportItemsSteps } from "@/components/import-data/items/import-items-steps";
import { CsvDropzone } from "@/components/import-data/csv-dropzone";
import { IconButton } from "@/components/ui/icon-button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { sleep } from "@/lib/utils";
import { ITEMS, ImportButton } from "@/components/import-data/import-btn";
import { ItemsTable } from "@/components/import-data/items/items-table";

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

export default function ImportItemsPage() {
  const [data, setData] = useState([]);
  const itemsToImport = [];
  const itemsWithError = [];

  data.forEach((row) => {
    let error = false;
    let modifiedRow = { ...row };
    columns.forEach((column) => {
      const cell = modifiedRow[column];
      if (!cell) {
        error = true;
        modifiedRow[column] = {
          type: "error",
          title: "Missing",
          message: `${column} is Missing`,
          [column]: cell,
        };
      }
    });
    if (error) {
      itemsWithError.push(modifiedRow);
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
          <PageHeader back title="Import Items in 3 Steps"></PageHeader>
          <div className="mt-6 grid md:grid-cols-2 gap-8">
            <ImportItemsSteps />
            <CsvDropzone populate={populate} />
          </div>
        </Fragment>
      )}
    </Page>
  );
}

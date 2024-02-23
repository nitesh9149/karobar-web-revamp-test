"use client";
import {
  CalendarIcon,
  NoCustomFieldIcon,
  PinFillIcon,
  TextFieldsIcon,
  TrashIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import React, { useState } from "react";
import { Card, CardBody } from "@/components/ui/card";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { GoBackButton } from "@/components/ui/go-back-button";
import { CustomFieldsOpenDialog } from "./custom-fields-dialog";

export const CustomFieldItems = () => {
  const [customFields, setCustomFields] = useState([]);

  const removeAdditionalField = (fieldName) => {
    const updatedFields = customFields.filter(
      (field) => field.fieldName !== fieldName
    );
    setCustomFields(updatedFields);
  };

  const checkDuplicateField = (data) => {
    return customFields.some(
      (field) =>
        field.fieldName.toLowerCase().replace(/\s/g, "") ===
        data.fieldName.toLowerCase().replace(/\s/g, "")
    );
  };
  const addAdditionalFields = (data) => {
    setCustomFields([...customFields, data]);
  };

  return (
    <div className="w-full lg:max-w-[620px] min-h-full">
      <div className="flex flex-col items-start md:items-center md:flex-row justify-between py-6 gap-y-4">
        <div className="flex items-center gap-1">
          <GoBackButton />
          <HeadingLg>Manage Custom Fields</HeadingLg>
        </div>
        <CustomFieldsOpenDialog
          additionalFields={customFields}
          checkDuplicateField={checkDuplicateField}
          addAdditionalFields={addAdditionalFields}
        />
      </div>
      {customFields?.length > 0 ? (
        <div className="flex flex-col gap-4">
          {customFields.map((field) => (
            <CustomFieldItem
              key={field.fieldName}
              field={field}
              removeAdditionalField={removeAdditionalField}
            />
          ))}
        </div>
      ) : (
        <Empty className="px-4 pt-10 pb-16 flex flex-col items-center justify-center">
          <div className="px-10 py-9">
            <NoCustomFieldIcon />
          </div>
          <EmptyTitle className="text-20 font-semibold">
            No Custom Fields Created Yet.
          </EmptyTitle>
          <EmptyDescription>
            Add Additional fields for item details and manage items easily on
            inventory.
          </EmptyDescription>
        </Empty>
      )}
    </div>
  );
};

const IconTypes = {
  text: TextFieldsIcon,
  date: CalendarIcon,
  number: PinFillIcon,
};

const CustomFieldItem = ({ field, removeAdditionalField }) => {
  const [showField, setShowField] = useState(field.showField || false);
  const Icon = IconTypes[field.fieldType];
  return (
    <Card>
      <span
        className="bg-secondary text-icon-icon hover:text-icon-icon size-12 flex items-center justify-center"
        aria-hidden
      >
        <Icon />
      </span>
      <CardBody>
        <BodyMd weight="500" className="capitalize">
          {field.fieldLabel}
        </BodyMd>
        <BodySm className="text-12 font-medium capitalize">
          {field.fieldType}
        </BodySm>
      </CardBody>
      <span className="flex gap-4 items-center">
        <Switch
          aria-label={`Show/Hide ${field.fieldName} field`}
          checked={showField}
          onCheckedChange={setShowField}
        />
        <DeleteFieldDialog
          field={field}
          removeAdditionalField={removeAdditionalField}
        />
      </span>
    </Card>
  );
};

const DeleteFieldDialog = ({ field, removeAdditionalField }) => {
  const [isDeleteFieldOpen, setDeleteFieldOpen] = useState(false);
  return (
    <AlertDialog open={isDeleteFieldOpen} onOpenChange={setDeleteFieldOpen}>
      <AlertDialogTrigger asChild>
        <IconButton
          label="delete field"
          intent="ghost"
          size="2"
          className="text-icon-error hover:text-icon-error "
        >
          <TrashIcon />
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Custom Field</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription>
          Are you sure you want to delete this party field? All information
          stored in this fields will be lost.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <Button
            size="2"
            className="text-error"
            intent="outline"
            onClick={() => {
              removeAdditionalField(field.fieldName);
              setDeleteFieldOpen(false);
            }}
          >
            Yes, Delete
          </Button>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              No Keep
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

let customFields = [
  {
    fieldName: "Helo",
    fieldType: "number",
    showField: false,
  },
  {
    fieldName: "Second",
    fieldType: "date",
    showField: true,
  },
];

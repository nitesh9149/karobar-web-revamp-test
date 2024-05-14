import {
  CalendarIcon,
  NoCustomFieldIcon,
  PinFillIcon,
  TextFieldsIcon,
  TrashIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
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
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { GoBackButton } from "@/components/ui/go-back-button";
import { CustomFieldsOpenDialog } from "./custom-fields-dialog";
import {
  useDeletePartySettingsCustomField,
  usePartySettings,
  useUpdatePartySettings,
} from "@/query-mutations/parties";
import { Switch } from "@/components/ui/switch";
import { debounce } from "lodash";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const CustomFieldItems = () => {
  const { data, isLoading } = usePartySettings();
  const customFields = data?.custom_fields;
  return (
    <div className="w-full">
      <div className="flex flex-col items-start md:items-center md:flex-row justify-between mb-6 gap-y-4">
        <div className="flex items-center gap-1">
          <GoBackButton />
          <HeadingLg>Manage Custom Fields</HeadingLg>
        </div>
        <CustomFieldsOpenDialog additionalFields={customFields} />
      </div>

      {isLoading || customFields?.length ? (
        <div className="flex flex-col gap-4">
          {!customFields?.length
            ? [...Array(4).keys()].map((id) => (
                <Skeleton className="h-20 rounded-4" key={id} />
              ))
            : customFields.map((field) => (
                <CustomFieldItem
                  key={field.idx}
                  idx={field.idx}
                  showField={field.show_field}
                  fieldName={field.field_name}
                  fieldType={field.field_type}
                  showInPrint={field.show_in_print}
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

const CustomFieldItem = ({
  showField,
  idx,
  fieldName,
  fieldType,
  showInPrint,
}) => {
  const Icon = IconTypes[fieldType];
  const { mutate } = useUpdatePartySettings();

  function handleShowFieldChange(checked) {
    mutate({
      meta: {
        custom_fields: [
          {
            idx: idx,
            field_name: fieldName,
            field_type: fieldType,
            show_in_print: showInPrint,
            show_field: checked,
          },
        ],
      },
    });
  }

  return (
    <Card className="flex-row">
      <span
        className="bg-secondary text-icon-icon hover:text-icon-icon size-12 flex items-center justify-center"
        aria-hidden
      >
        <Icon />
      </span>
      <CardBody>
        <BodyMd weight="500" className="capitalize">
          {fieldName}
        </BodyMd>
        <BodySm className="text-12 font-medium capitalize">{fieldType}</BodySm>
      </CardBody>
      <span className="flex gap-4 items-center">
        <Switch
          key={showField}
          defaultChecked={showField}
          onCheckedChange={debounce(handleShowFieldChange, 300)}
          aria-label={`Show/Hide ${fieldName} field`}
        />
        <DeleteFieldDialog idx={idx} />
      </span>
    </Card>
  );
};

const DeleteFieldDialog = ({ idx }) => {
  const [isDeleteFieldDialogOpen, setIsDeleteFieldDialogOpen] = useState(false);
  const { mutate: deleteCustomFieldFn, isPending } =
    useDeletePartySettingsCustomField({
      onSuccess: () => {
        setIsDeleteFieldDialogOpen(false);
      },
    });

  return (
    <AlertDialog
      open={isDeleteFieldDialogOpen}
      onOpenChange={setIsDeleteFieldDialogOpen}
    >
      <Tooltip>
        <TooltipTrigger asChild>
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
        </TooltipTrigger>
        <TooltipContent title="Delete Custom Field" />
      </Tooltip>

      <AlertDialogContentBasic
        title="Delete Custom Field"
        description="Are you sure you want to delete this party field? All information
          stored in this fields will be lost."
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            size="2"
            className="text-error"
            intent="outline"
            disabledAndLoading={isPending}
            onClick={() => {
              deleteCustomFieldFn({
                custom_field_idx: idx,
              });
            }}
          >
            Yes, Delete
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              No Keep
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

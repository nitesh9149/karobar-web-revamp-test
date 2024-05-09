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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { useBusiness } from "@/context/business";

export function usePartyCustomFields() {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["party", "custom-fields", business.idx],
    queryFn: async () => {
      const response = await authAxios.get(
        `/business/${business.idx}/party-settings/`
      );
      return response.data;
    },
  });
}

function useDeletePartyCustomField() {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: async (payload) => {
      console.log({ payload });
      const response = await authAxios.post(
        `/business/${business.idx}/delete-party-settings-custom-field/`,
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      console.log("inside useDeletePartyCustomField", { data });
      queryClient.invalidateQueries({
        queryKey: ["party", "custom-fields", business.idx],
      });
    },
    onError: (error) => {
      console.log("inside useDeletePartyCustomField", { error });
    },
  });
}

export const CustomFieldItems = () => {
  const { data, isLoading } = usePartyCustomFields();
  if (isLoading) return <p>loading...</p>;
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
      {customFields?.length ? (
        <div className="flex flex-col gap-4">
          {customFields.map((field) => (
            <CustomFieldItem
              key={field.idx}
              idx={field.idx}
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

const CustomFieldItem = ({ idx, fieldName, fieldType }) => {
  // const [showField, setShowField] = useState(false);
  const Icon = IconTypes[fieldType];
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
        {/* <Switch
          aria-label={`Show/Hide ${fieldName} field`}
          checked={showField}
          onCheckedChange={setShowField}
        /> */}
        <DeleteFieldDialog idx={idx} />
      </span>
    </Card>
  );
};

const DeleteFieldDialog = ({ idx }) => {
  const [isDeleteFieldDialogOpen, setIsDeleteFieldDialogOpen] = useState(false);
  const { mutate: deleteCustomField, isPending } = useDeletePartyCustomField();

  return (
    <AlertDialog
      open={isDeleteFieldDialogOpen}
      onOpenChange={setIsDeleteFieldDialogOpen}
    >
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
              deleteCustomField(
                {
                  custom_field_idx: idx,
                },
                {
                  onSuccess: () => {
                    setIsDeleteFieldDialogOpen(false);
                  },
                }
              );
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

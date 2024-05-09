import React, { useState } from "react";
import { ChevronDown, ChevronLeft, ImportIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { useForm } from "react-hook-form";
import { Dialog, DialogContentBordered } from "../ui/dialog";
import { AddPartyForm } from "./add-party-form";
import { CustomFieldDialogContent, CustomFieldForm } from "./custom-field-form";

export function AddPartyBtnGroup() {
  const [currentTab, setCurrentTab] = useState("credit");
  const [additionalFields, setAdditionalFields] = useState([]);
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);

  const openCustomFieldModal = () => {
    setAddPartyModalOpen(false);
    setCustomFieldModalOpen(true);
  };

  const closeCustomFieldModal = () => {
    setAddPartyModalOpen(true);
    setCustomFieldModalOpen(false);
  };

  const removeAdditionalField = (fieldName) => {
    const updatedFields = additionalFields.filter(
      (field) => field.fieldName !== fieldName
    );
    setAdditionalFields(updatedFields);
    form.unregister(fieldName);
  };

  const checkDuplicateField = (data) => {
    return additionalFields.some(
      (field) =>
        field.fieldName.toLowerCase().replace(/\s/g, "") ===
        data.fieldName.toLowerCase().replace(/\s/g, "")
    );
  };

  const changeTab = (tab) => {
    setCurrentTab(tab);
  };

  const addAdditionalFields = (data) => {
    setAdditionalFields([...additionalFields, data]);
  };

  const form = useForm({
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      balanceType: "",
      partyType: "customer",
      paymentType: "toGive",
      partyAddress: "",
      partyEmail: "",
      asOfDate: "",
      openingBalance: 0,
    },
  });

  const onSuccessfullPartyCreate = () => setAddPartyModalOpen(false);

  return (
    <div className="flex">
      <Button
        size="2"
        onClick={() => setAddPartyModalOpen(true)}
        className="rounded-tr-none rounded-br-none"
        iconStart={PlusIcon}
      >
        Add Party
      </Button>

      <Dialog open={isAddPartyModalOpen} onOpenChange={setAddPartyModalOpen}>
        <DialogContentBordered className="max-w-[850px]" title="Add New Party">
          <AddPartyForm
            form={form}
            openCustomFieldModal={openCustomFieldModal}
            additionalFields={additionalFields}
            onSuccessfullPartyCreate={onSuccessfullPartyCreate}
            removeAdditionalField={removeAdditionalField}
            currentTab={currentTab}
            changeTab={changeTab}
          />
        </DialogContentBordered>
      </Dialog>

      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={
          isCustomFieldModalOpen ? closeCustomFieldModal : openCustomFieldModal
        }
      >
        <CustomFieldDialogContent
          title="Add Custom Field"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Add Parties"
              onClick={closeCustomFieldModal}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <CustomFieldForm
            openCustomFieldModal={openCustomFieldModal}
            closeCustomFieldModal={closeCustomFieldModal}
            checkDuplicateField={checkDuplicateField}
            addAdditionalFields={addAdditionalFields}
          />
        </CustomFieldDialogContent>
      </Dialog>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            size="2"
            label="Import Parties"
            className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
          >
            <ChevronDown />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <ImportIcon />
            </DropdownMenuIcon>
            Import Parties
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

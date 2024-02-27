"use client";

import React, { useState } from "react";
import { ChevronDown, ImportIcon, PlusIcon } from "../icons";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { AddPartyForm } from "./add-party-form";
import { CustomFieldForm } from "./custom-field-form";

export function AddPartyBtnGroup() {
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState("credit");
  const [additionalFields, setAdditionalFields] = useState([]);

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
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-[850px] overflow-y-auto scrollbar-thin">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add New Party</DialogTitle>
          </DialogHeader>
          <AddPartyForm
            form={form}
            openCustomFieldModal={openCustomFieldModal}
            additionalFields={additionalFields}
            removeAdditionalField={removeAdditionalField}
            currentTab={currentTab}
            changeTab={changeTab}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={
          isCustomFieldModalOpen ? closeCustomFieldModal : openCustomFieldModal
        }
      >
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-lg overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Custom Field</DialogTitle>
          </DialogHeader>
          <CustomFieldForm
            openCustomFieldModal={openCustomFieldModal}
            closeCustomFieldModal={closeCustomFieldModal}
            checkDuplicateField={checkDuplicateField}
            addAdditionalFields={addAdditionalFields}
          />
        </DialogContent>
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

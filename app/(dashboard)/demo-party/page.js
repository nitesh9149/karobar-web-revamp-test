"use client";
import AddPartyForm from "../../../components/parties/add-party-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CustomFieldForm from "../../../components/parties/custom-field-form";
import { useState } from "react";
import { useForm } from "react-hook-form";

const DemoAddPage = () => {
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
    // resolver: zodResolver(formSchema),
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
    <div>
      <Button onClick={() => setAddPartyModalOpen(true)} intent="secondary">
        Open Form
      </Button>
      <Dialog open={isAddPartyModalOpen} onOpenChange={setAddPartyModalOpen}>
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-[850px] overflow-y-auto">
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
    </div>
  );
};

export default DemoAddPage;

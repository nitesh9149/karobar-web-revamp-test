"use client";
import AddPartyForm from "../parties/_components/add-party-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CustomFieldForm from "../parties/_components/custom-field-form";
import { useState } from "react";
import { useForm } from "react-hook-form";

const DemoAddPage = () => {
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState("credit");
  const [additionalFields, setAdditionalFields] = useState([]);

  const changeTab = (tab) => {
    setCurrentTab(tab);
  };

  const toggleCustomFieldModal = () => {
    setCustomFieldModalOpen(!isCustomFieldModalOpen);
  };
  const toggleAddPartyModal = () => {
    setAddPartyModalOpen(!isAddPartyModalOpen);
  };

  const checkDuplicateField = (data) => {
    return additionalFields.some(
      (field) =>
        field.fieldName.toLowerCase().replace(/\s/g, "") ===
        data.fieldName.toLowerCase().replace(/\s/g, "")
    );
  };
  const mutateAdditionalFields = (data) => {
    setAdditionalFields([...additionalFields, data]);
    return;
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
            toggleCustomFieldModal={toggleCustomFieldModal}
            toggleAddPartyModal={toggleAddPartyModal}
            additionalFields={additionalFields}
            currentTab={currentTab}
            changeTab={changeTab}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={setCustomFieldModalOpen}
      >
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-lg overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Custom Field</DialogTitle>
          </DialogHeader>
          <CustomFieldForm
            mutateAdditionalFields={mutateAdditionalFields}
            toggleAddPartyModal={toggleAddPartyModal}
            toggleCustomFieldModal={toggleCustomFieldModal}
            checkDuplicateField={checkDuplicateField}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DemoAddPage;

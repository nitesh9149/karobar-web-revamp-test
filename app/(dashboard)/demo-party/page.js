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
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  userImage: z.any(),
  fullName: z.string({ required_error: "Full name is required" }).min(5, {
    message: "Full name must be at least 5 characters.",
  }),
  phoneNumber: z
    .string()
    .min(8, { message: "Phone number must be atleast 8 characters" })
    .max(12, { message: "Phone number cannot be more than 12 characters" }),
  partyCategory: z.string({ required_error: "Party Category is required" }),
  partyType: z.string(),
  paymentType: z.string(),
  // When using numbers and dates, you must use coerce
  openingBalance: z.coerce
    .number({ required_error: "Opening balance is required" })
    .nonnegative({ message: "Balance cannot be negative" }),
  asOfDate: z.date(),
  partyAddress: z.string(),
  // partyEmail: z.string().email("Must be a valid email"),
});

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
  const mutateAdditionalFields = (data) => {
    setAdditionalFields([...additionalFields, data]);
  };
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      balanceType: "",
      partyType: "customer",
      paymentType: "toGive",
      partyAddress: "",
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
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DemoAddPage;

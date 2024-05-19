import { EditIcon } from "@/components/icons";
import {
  partyTypes,
  paymentTypes,
} from "@/components/parties/add-update-party-form";
import { Button } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooter,
  DialogFooterBordered,
  DialogHeader,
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
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { sleep } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  // id: z.string().min(1, { message: "Id is required" }),
  name: z.string().min(1, {
    message: "Full Name is required",
  }),
  phoneNumber: z.coerce.number().min(1, {
    message: "Phone Number is required",
  }),
  partyType: z.string().min(1, {
    message: "Party Type is required",
  }),
  partyAddress: z.string().min(1, { message: "Party Address is required" }),
  openingBalance: z.coerce.number().min(1, {
    message: "Opening Balance is required",
  }),
  openingBalanceType: z.string().min(1, {
    message: "Opening Balance Type is required",
  }),
});

function ImportPartyDetailModal({ rowId, partyData, updateRow }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton
          label="Edit"
          intent="neutralSoft"
          className="bg-transparent"
        >
          <EditIcon />
        </IconButton>
      </DialogTrigger>
      <DialogContentBordered className="max-w-2xl" title="Edit Party Details">
        <ImportPartyDetailForm
          partyData={partyData}
          updateRow={updateRow}
          rowId={rowId}
          afterSubmit={() => setOpen(false)}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

const columnNamesMap = {
  name: "Name",
  phoneNumber: "Phone Number",
  partyType: "Party Type",
  openingBalance: "Opening Balance",
  partyAddress: "Address",
  balanceType: "Receivable/Payable",
};

const getInitialValues = (data) => {
  const initialValues = {};

  for (const key in data) {
    if (data.hasOwnProperty(key)) {
      const value = data[key];

      if (
        value &&
        typeof value === "object" &&
        "type" in value &&
        value.type === "error"
      ) {
        initialValues[key] = value[key] !== undefined ? value[key] : "";
      } else {
        initialValues[key] = value !== undefined && value !== null ? value : "";
      }
    }
  }

  return initialValues;
};

function ImportPartyDetailForm({
  afterSubmit,
  className,
  partyData,
  rowId,
  updateRow,
}) {
  // Get initial values from partyData
  const initialValues = getInitialValues(partyData);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      // id: initialValues?.[columnNamesMap.id] || "",
      name: initialValues?.[columnNamesMap.name] || "",
      phoneNumber: initialValues?.[columnNamesMap.phoneNumber] || "",
      partyType:
        initialValues?.[columnNamesMap.partyType] || partyTypes[0].value,
      partyAddress: initialValues?.[columnNamesMap.partyAddress] || "",
      openingBalance: initialValues?.[columnNamesMap.openingBalance] || "",
      openingBalanceType: paymentTypes[0].value,
    },
  });

  async function onSubmit(values) {
    const {
      name,
      phoneNumber,
      partyType,
      partyAddress,
      openingBalance,
      openingBalanceType,
    } = values;
    const modifiedValues = {
      Name: name,
      Name: name,
      "Party Type": partyType,
      "Phone Number": phoneNumber,
      Address: partyAddress,
      "Opening Balance": openingBalance,
      "Receivable/Payable": openingBalanceType,
    };
    updateRow(rowId, modifiedValues);
    afterSubmit();
  }

  return (
    <Form {...form}>
      <form
        noValidate
        className={className}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContentBorderedScrollableArea>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the name of party" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter party phone no."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="partyType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel id="partyType">Party Type</FormLabel>
                  <FormControl>
                    <ButtonRadioGroup
                      aria-labelledby="partyType"
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      {partyTypes.map(({ label, value }) => (
                        <ButtonRadioItem
                          key={value}
                          value={value}
                          size="2"
                          intent={
                            field.value === value
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                        >
                          {label}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="partyAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Party Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter party address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="openingBalance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opening Balance</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter opening balance"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="openingBalanceType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel id="openingBalanceType">
                    Opening Balance Type
                  </FormLabel>
                  <FormControl>
                    <ButtonRadioGroup
                      aria-labelledby="openingBalanceType"
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      {paymentTypes.map(({ label, value }) => (
                        <ButtonRadioItem
                          size="2"
                          key={value}
                          value={value}
                          intent={
                            field.value === value
                              ? "primaryAccentBordered"
                              : "neutralAccent"
                          }
                        >
                          {label}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button disabled={form.formState.isSubmitting} type="submit">
            Update Details
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

export { ImportPartyDetailModal };

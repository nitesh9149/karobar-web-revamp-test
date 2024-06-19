import { EditIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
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
import { PositiveDecimalInput, Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateParty } from "@/query-mutations/parties";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
  name: "Party Name",
  phoneNumber: "Phone Number",
  partyType: "Customer/Supplier",
  openingBalance: "Opening Balance",
  partyAddress: "Address",
  balanceType: "Receivable/Payable",
};

//this function extracts values because some values may contain object with error
const getInitialValues = (data) => {
  const initialValues = {};
  Object.keys(data).forEach((key) => {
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
  });
  return initialValues;
};

function ImportPartyDetailForm({
  afterSubmit,
  className,
  partyData,
  rowId,
  updateRow,
}) {
  const { toast } = useToast();
  // Get initial values from partyData
  const initialValues = getInitialValues(partyData);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.[columnNamesMap.name] || "",
      phoneNumber: initialValues?.[columnNamesMap.phoneNumber] || "",
      partyType:
        initialValues?.[columnNamesMap.partyType] || partyTypes[0].value,
      partyAddress: initialValues?.[columnNamesMap.partyAddress] || "",
      openingBalance: initialValues?.[columnNamesMap.openingBalance] || 0,
      openingBalanceType: paymentTypes[0].value,
    },
  });

  const checkPartyMutation = useCreateOrUpdateParty({
    onSuccess: () => {
      //since we have to set it to the table
      const modifiedValues = {
        "Party Name": form.getValues().name,
        "Customer/Supplier": form.getValues().partyType,
        "Phone Number": form.getValues().phoneNumber,
        Address: form.getValues().partyAddress,
        "Opening Balance": form.getValues().openingBalance,
        "Receivable/Payable": form.getValues().openingBalanceType,
      };
      updateRow(rowId, modifiedValues);
      afterSubmit();
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        name: "name",
        phone_number: "phoneNumber",
      };
      for (let key of Object.keys(errorObj)) {
        form.setError(backendToFrontEndMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });
      }
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
      return;
    },
  });

  async function onSubmit(values) {
    const { name, phoneNumber } = values;
    const payload = {
      name,
      //should pass "" instead of 0 to the backend
      phone_number: !phoneNumber ? "" : phoneNumber,
    };
    //check if the party phone number or name already exists in database
    checkPartyMutation.mutate({
      formData: payload,
      params: { check_input_errors: true },
    });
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
                    <Input
                      intent="transparent"
                      placeholder="Enter the name of party"
                      {...field}
                    />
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
                      intent="transparent"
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
                    <Input
                      intent="transparent"
                      placeholder="Enter party address"
                      {...field}
                    />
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
                    <PositiveDecimalInput
                      intent="transparent"
                      startIcon="Rs."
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
          <ButtonWithLoader
            disabledAndLoading={checkPartyMutation.isPending}
            type="submit"
          >
            Update Details
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

const schema = z.object({
  name: z.string().min(1, {
    message: "Full Name is required",
  }),
  phoneNumber: z.coerce.string().optional(),
  partyType: z.string().min(1, {
    message: "Party Type is required",
  }),
  partyAddress: z.string().optional(),
  openingBalance: z.coerce
    .number()
    .min(0, {
      message: "Opening Balance cannot be negative",
    })
    .optional(),
  openingBalanceType: z.string().min(1, {
    message: "Opening Balance Type is required",
  }),
});

const partyTypes = [
  { label: "Customer", value: "Customer" },
  { label: "Supplier", value: "Supplier" },
];
const paymentTypes = [
  { label: "To Receive", value: "Receivable" },
  { label: "To Give", value: "Payable" },
];

export { ImportPartyDetailModal, getInitialValues };

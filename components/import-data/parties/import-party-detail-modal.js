import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PositiveDecimalInput, Input } from "@/components/ui/input";
import { useCreateOrUpdateParty } from "@/features/parties/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

function ImportPartyDetailModal({ children, ...props }) {
  return (
    <DialogContentBordered
      className="max-w-2xl"
      title="Edit Party Details"
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
}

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

const backendToFrontEndPartiesMap = {
  name: "name",
  phone_number: "phoneNumber",
  opening_balance: "openingBalance",
};

export function transformErrors(errors, errorsMap) {
  if (!errors) return {};
  const result = {};
  Object.keys(errors).forEach((key) => {
    result[errorsMap[key]] = {
      message: errors[key][0],
      type: "custom",
    };
  });
  return result;
}

function ImportPartyDetailForm({
  afterSubmit,
  className,
  partyData,
  rowId,
  updateRow,
  deleteRow,
  errors = {},
}) {
  const { toast } = useToast();
  // Get initial values from partyData
  const initialValues = getInitialValues(partyData);

  const memoizedErrors = useMemo(() => {
    return transformErrors(errors, backendToFrontEndPartiesMap);
  }, [errors]);

  const form = useForm({
    errors: memoizedErrors,
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.name?.toString() || "",
      phoneNumber: initialValues?.phone_number?.toString() || "",
      partyType:
        initialValues?.party_type === "customer" ||
        initialValues.party_type === "supplier"
          ? initialValues.party_type
          : partyTypes[0].value,
      partyAddress: initialValues?.address?.toString() || "",
      openingBalance: initialValues?.opening_balance
        ? Math.abs(initialValues.opening_balance)
        : 0,
      openingBalanceType:
        initialValues?.balance_type === "receivable" ||
        initialValues.balance_type === "payable"
          ? initialValues.balance_type
          : balanceTypes[0].value,
    },
  });

  const checkPartyMutation = useCreateOrUpdateParty({
    onSuccess: () => {
      //since we have to set it to the table
      const balanceType = form.getValues().openingBalanceType;
      const openingBalanceAmount = form.getValues().openingBalance || 0;
      const modifiedValues = {
        name: form.getValues().name,
        party_type: form.getValues().partyType,
        phone_number: form.getValues().phoneNumber,
        address: form.getValues().partyAddress,
        opening_balance:
          balanceType === "payable"
            ? 0 - openingBalanceAmount
            : openingBalanceAmount,
        balance_type: balanceType,
      };
      updateRow(rowId, modifiedValues);
      afterSubmit();
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      for (let key of Object.keys(errorObj)) {
        form.setError(
          backendToFrontEndPartiesMap[key],
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true }
        );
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
    const { name, phoneNumber, openingBalance } = values;
    const payload = {
      name,
      //should pass "" instead of 0 to the backend
      phone_number: !phoneNumber ? "" : phoneNumber,
      opening_balance: openingBalance,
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
        autoComplete="off"
        className={className}
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <DialogContentBorderedScrollableArea>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter the name of party"
                      onChange={(e) => {
                        onChange(e.target.value);
                        form.clearErrors("name");
                      }}
                      {...rest}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter party phone no."
                      onChange={(e) => {
                        onChange(e.target.value);
                        form.clearErrors("phoneNumber");
                      }}
                      {...rest}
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
              render={({ field: { onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Opening Balance</FormLabel>
                  <FormControl>
                    <InputWithCurrencyPrefix
                      intent="transparent"
                      placeholder="Enter opening balance"
                      onChange={(value) => {
                        onChange(value);
                        form.clearErrors("openingBalance");
                      }}
                      {...rest}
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
                      {balanceTypes.map(({ label, value }) => (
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
          <DialogClose asChild className="mr-auto">
            <Button
              intent="secondaryAccentBordered"
              onClick={() => deleteRow(rowId)}
            >
              Delete
            </Button>
          </DialogClose>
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
  name: z
    .string()
    .min(1, {
      message: "Full Name is required",
    })
    .max(100, { message: "Full Name cannot exceed 100 characters" }),
  phoneNumber: z.string().optional(),
  partyType: z.string().min(1, {
    message: "Party Type is required",
  }),
  partyAddress: z.string().optional(),
  openingBalance: z.coerce
    .number({ invalid_type_error: "Opening Balance must be a valid number" })
    .min(0, {
      message: "Opening Balance cannot be negative",
    })
    .optional(),
  openingBalanceType: z.string().min(1, {
    message: "Opening Balance Type is required",
  }),
});

const partyTypes = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];
const balanceTypes = [
  { label: "To Receive", value: "receivable" },
  { label: "To Give", value: "payable" },
];

export { ImportPartyDetailModal, ImportPartyDetailForm, getInitialValues };

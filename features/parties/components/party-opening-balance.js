import { FilledEditIcon, FilledTrashIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { DatePicker, PositiveDecimalInput } from "@/components/ui/input";
import { Slot } from "@radix-ui/react-slot";
import React, { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import {
  PARTY_OPENING_BALANCE_TYPE,
  PARTY_OPENING_BALANCE_TYPES,
} from "../constants";
import { useUpdatePartyOpeningBalance } from "../queries-mutations";
import { formatISO } from "date-fns";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useDeleteTransaction } from "@/features/transaction/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { calculateOpeningBalanceType } from "../utils";

function PartyOpeningBalanceDialogContent({ title, children, hidden }) {
  return (
    <DialogContentBordered
      title={title || "Edit Opening Balance"}
      hidden={hidden}
    >
      <Slot>{children}</Slot>
    </DialogContentBordered>
  );
}

function PartyOpeningBalanceForm({
  date,
  balance,
  partyName,
  transactionIdx,

  initialDisabledView,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  afterSuccess,
  ...props
}) {
  const router = useRouter();
  const { toast } = useToast();
  const partyId = router.query.id;
  const [disabledView, setDisabledView] = useState(initialDisabledView);

  const form = useForm({
    defaultValues: {
      date,
      balance: Math.abs(balance),
      balanceType: calculateOpeningBalanceType(balance),
    },
  });

  const updatePartyOpeningBalanceMutation = useUpdatePartyOpeningBalance({
    onSuccess: () => {
      afterSuccess();
      toast({
        title: `Opening balance for ${partyName} updated successfully`,
      });
    },
  });

  function onSubmit(values) {
    const debitOrCredit =
      values.balanceType === PARTY_OPENING_BALANCE_TYPE.toGive
        ? "-"
        : values.balanceType === PARTY_OPENING_BALANCE_TYPE.toRecieve
        ? "+"
        : null;

    updatePartyOpeningBalanceMutation.mutate({
      partyId,
      total_amount: debitOrCredit + values.balance,
      date: formatISO(date),
    });
  }

  return (
    <Form {...form}>
      <form {...props} onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-6">
          <div className="grid md:grid-cols-2 gap-6">
            <FormField
              name="balance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opening Balance</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput
                      intent="transparent"
                      placeholder="eg. 0"
                      disabled={disabledView}
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      disabled={disabledView}
                      setDate={(value) => field.onChange(value)}
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <FormField
            name="balanceType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Opening Balance Type</FormLabel>
                <ButtonRadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  {PARTY_OPENING_BALANCE_TYPES.map(({ label, value }) => {
                    const active = field.value === value;
                    return (
                      <ButtonRadioItem
                        size="2"
                        key={value}
                        value={value}
                        disabled={active ? false : disabledView}
                        intent={
                          active ? "primaryAccentBordered" : "neutralAccent"
                        }
                      >
                        {label}
                      </ButtonRadioItem>
                    );
                  })}
                </ButtonRadioGroup>
              </FormItem>
            )}
          />
        </div>

        <DialogFooterBordered>
          {disabledView ? (
            <Fragment>
              <Button
                className="order-last"
                iconStart={FilledEditIcon}
                onClick={() => setDisabledView(false)}
              >
                Edit Details
              </Button>
              <AlertDialog
                open={deleteConfirmationDialogOpen}
                onOpenChange={setDeleteConfirmationDialogOpen}
              >
                <AlertDialogTrigger asChild>
                  <Button iconStart={FilledTrashIcon} intent="outline">
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <DeletePartyOpeningBalanceAlertDialogContent
                  transactionIdx={transactionIdx}
                  partyName={partyName}
                />
              </AlertDialog>
            </Fragment>
          ) : (
            <Fragment>
              <DialogClose asChild>
                <Button intent="outline">Cancel</Button>
              </DialogClose>
              <ButtonWithLoader
                type="submit"
                disabledAndLoading={updatePartyOpeningBalanceMutation.isPending}
              >
                Update Balance
              </ButtonWithLoader>
            </Fragment>
          )}
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function DeletePartyOpeningBalanceAlertDialogContent({
  transactionIdx,
  partyName,
}) {
  const { toast } = useToast();
  const { mutate, isPending } = useDeleteTransaction({
    onSuccess(data) {
      console.log({ data });
      toast({
        title: `Opening balance for ${partyName} deleted successfully`,
      });
    },
  });

  return (
    <AlertDialogContentBasic
      className="max-w-md"
      title="Delete Opening Balance"
      description={`Are you sure you want to delete the opening balance for ${partyName}`}
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            No, Keep
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          size="2"
          intent="danger"
          disabledAndLoading={isPending}
          onClick={() => mutate(transactionIdx)}
        >
          Yes, Delete
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
}

export { PartyOpeningBalanceDialogContent, PartyOpeningBalanceForm };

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
  FormMessage,
} from "@/components/ui/form";
import { DatePicker } from "@/components/ui/input";
import { Slot } from "@radix-ui/react-slot";
import React, { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import {
  PARTY_OPENING_BALANCE_TYPE,
  PARTY_OPENING_BALANCE_TYPES,
} from "../constants";
import {
  useDeletePartyOpeningBalance,
  useUpdatePartyOpeningBalance,
} from "../queries-mutations";
import { formatISO } from "date-fns";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { calculateBalanceType } from "../utils";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import {
  useIsTransactionDateLocked,
  useStaffPermissionCheck,
} from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";
import { isCurrentBusinessArchived } from "@/utils";

function PartyOpeningBalanceDialogContent({ title, children, hidden }) {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      title={title || t("editOpeningBalance")}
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
  partyType,
  initialDisabledView,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  afterSuccess,
  ...props
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const partyId = router.query.id;
  const [disabledView, setDisabledView] = useState(initialDisabledView);

  const form = useForm({
    resolver: zodResolver(
      z.object({
        date: z.coerce.date(),
        balance: z.coerce
          .number()
          .min(0.01, { message: t("openingBalanceGtThanZero") }),
        balanceType: z.string().optional(),
      }),
    ),
    defaultValues: {
      date,
      balance: Math.abs(balance),
      balanceType: calculateBalanceType(balance),
    },
  });

  const updatePartyOpeningBalanceMutation = useUpdatePartyOpeningBalance({
    onSuccess: () => {
      afterSuccess();
      toast({
        title: t("openingBalanceUpdated", { name: partyName }),
      });
    },
  });

  const isPermissionDeleteParty = useStaffPermissionCheck(
    `delete_${partyType}`,
  );
  const isPermissionEditParty = useStaffPermissionCheck(`edit_${partyType}`);
  const isTransactionDateLocked = useIsTransactionDateLocked();

  function onSubmit(values) {
    const debitOrCredit =
      values.balanceType === PARTY_OPENING_BALANCE_TYPE.toGive
        ? "-"
        : values.balanceType === PARTY_OPENING_BALANCE_TYPE.toReceive
          ? "+"
          : null;

    updatePartyOpeningBalanceMutation.mutate({
      partyId,
      total_amount: debitOrCredit + values.balance,
      date: formatISO(values.date),
    });
  }

  return (
    <Form {...form}>
      <form {...props} onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-6">
          <div className="grid md:grid-cols-2 gap-6">
            <FormField
              name="balance"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("openingBalance")}</FormLabel>
                  <FormControl>
                    <InputWithCurrencyPrefix
                      autoComplete="off"
                      intent="transparent"
                      placeholder="eg. 0"
                      disabled={disabledView}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("date")}</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      disabled={disabledView}
                      setDate={(value) => field.onChange(value)}
                      {...field}
                      notPermittedToUse={isTransactionDateLocked}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <FormField
            name="balanceType"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("openingBalanceType")}</FormLabel>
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
                        {t(label)}
                      </ButtonRadioItem>
                    );
                  })}
                </ButtonRadioGroup>
              </FormItem>
            )}
          />
        </div>

        {!isCurrentBusinessArchived() && (
          <DialogFooterBordered>
            {disabledView ? (
              <Fragment>
                {isPermissionEditParty && (
                  <Button
                    className="order-last"
                    iconStart={FilledEditIcon}
                    onClick={() => setDisabledView(false)}
                  >
                    {t("editDetails")}
                  </Button>
                )}
                {isPermissionDeleteParty && (
                  <AlertDialog
                    open={deleteConfirmationDialogOpen}
                    onOpenChange={setDeleteConfirmationDialogOpen}
                  >
                    <AlertDialogTrigger asChild>
                      <Button iconStart={FilledTrashIcon} intent="outline">
                        {t("delete")}
                      </Button>
                    </AlertDialogTrigger>
                    <DeletePartyOpeningBalanceAlertDialogContent
                      partyName={partyName}
                    />
                  </AlertDialog>
                )}
              </Fragment>
            ) : (
              <Fragment>
                <DialogClose asChild>
                  <Button intent="outline">{t("cancel")}</Button>
                </DialogClose>
                <ButtonWithLoader
                  type="submit"
                  disabledAndLoading={
                    updatePartyOpeningBalanceMutation.isPending
                  }
                >
                  {t("updateBalance")}
                </ButtonWithLoader>
              </Fragment>
            )}
          </DialogFooterBordered>
        )}
      </form>
    </Form>
  );
}

function DeletePartyOpeningBalanceAlertDialogContent({ partyName }) {
  const router = useRouter();
  const { t } = useTranslation();
  const partyId = router.query.id;

  const { toast } = useToast();

  const { mutate, isPending } = useDeletePartyOpeningBalance({
    onSuccess() {
      toast({
        title: t("openingBalanceDeleted", { name: partyName }),
      });
    },
  });

  return (
    <AlertDialogContentBasic
      className="max-w-md"
      title={`${t("deleteOpeningBalance")}?`}
      description={`${t("deleteOpeningBalanceConfirm", { partyName })}`}
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            {t("noKeep")}
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          size="2"
          intent="danger"
          disabledAndLoading={isPending}
          onClick={() => mutate(partyId)}
        >
          {t("yesDelete")}
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
}

export { PartyOpeningBalanceDialogContent, PartyOpeningBalanceForm };

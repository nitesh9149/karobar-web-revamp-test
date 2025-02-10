import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Input,
  InputwithIcons,
  PositiveDecimalInput,
} from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Image from "next/image";
import { cn } from "@/utils";
import { BodySm } from "@/components/ui/typography";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { useRequestWithdrawal } from "@/features/refer-and-earn/queries-mutations";
import { useToast } from "@/hooks/use-toast";

function RequestForWithdrawalForm({ submitSuccess }) {
  const { toast } = useToast();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      walletUsername: "",
      walletId: "",
      paymentMode: "esewa",
    },
  });
  const requesWithdrawal = useRequestWithdrawal({
    onSuccess: (data) => {
      form.reset();
      toast({
        intent: "successOutline",
        title: "Request Submitted!",
      });
      submitSuccess();
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail.amount[0] ||
          error?.response?.data?.detail ||
          "Something Went Wrong",
      });
    },
  });
  function onSubmit(values) {
    const data = {
      amount: values.amount,
      wallet_username: values.walletUsername,
      wallet_id: values.walletId,
      payment_mode: values.paymentMode,
    };
    requesWithdrawal.mutate(data);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-y-6">
          <FormField
            name="amount"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <PositiveDecimalInput
                    intent="transparent"
                    startIcon="Rs."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="paymentMode"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Choose Payment Mode</FormLabel>
                <FormControl>
                  <ButtonRadioGroup
                    value={field.value}
                    aria-labelledby="paymentMode"
                    onValueChange={field.onChange}
                  >
                    {paymentTypes.map(({ label, value, image }) => (
                      <ButtonRadioItem
                        intent="outline"
                        className={cn(
                          "hover:border-primary-solid",
                          field.value === value &&
                            "border-primary-solid bg-surface-primary",
                        )}
                        key={value}
                        value={value}
                      >
                        {image}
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
            name="walletUsername"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Wallet Username</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="eg. Ram Karki"
                    maxLength={50}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="walletId"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Wallet ID</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    type="number"
                    placeholder="eg. 9xxxxxxxxx"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center p-3 gap-2 rounded-4 bg-[var(--info-alpha-3)]">
            <span className="material-symbols-outlined filled-icon text-info">
              info
            </span>
            <BodySm className="text-info-hover">
              Please ensure correct wallet id & username to send money.
            </BodySm>
          </div>
        </div>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={requesWithdrawal.isPending}
            type="submit"
            intent="primary"
          >
            Request for Withdraw
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}
const schema = z.object({
  amount: z.coerce.number().min(1, { message: "Amount is required" }),
  walletUsername: z.string().min(1, { message: "Username is required" }),
  walletId: z.coerce.number().min(1, { message: "Wallet Id is required" }),
  paymentMode: z.string().min(1, { message: "Payment mode is required" }),
});
const paymentTypes = [
  {
    label: "eSewa",
    value: "esewa",
    image: <Image src="/img/esewa.png" width="24" height="24" alt="esewa" />,
  },
  {
    label: "Khalti",
    value: "khalti",
    image: <Image src="/img/khalti.png" width="24" height="24" alt="khalti" />,
  },
];
export { RequestForWithdrawalForm };

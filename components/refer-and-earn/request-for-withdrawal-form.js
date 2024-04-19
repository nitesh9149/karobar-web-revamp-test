import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, InputwithIcons } from "@/components/ui/input";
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
import { BodySm } from "../ui/typography";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
function RequestForWithdrawalForm({ submitSuccess }) {
  const form = useForm({
    // resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      userName: "",
      walletId: "",
      paymentMode: "esewa",
    },
  });

  function onSubmit(values) {
    console.log("values", values);
    submitSuccess();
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
                  <InputwithIcons type="number" startIcon="Rs." {...field} />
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
                            "border-primary-solid bg-surface-primary"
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
            name="userName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Wallet Username</FormLabel>
                <FormControl>
                  <Input placeholder="eg. Ram Karki" {...field} />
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
                  <Input placeholder="eg. 98xxxxxxxxxx" {...field} />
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
          <Button type="submit" intent="primary">
            Request for Withdraw
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}
// const schema = z.object({
//   amount: z.string().min(1, {
//     message: "Please enter reminder title",
//   }),
// });
const paymentTypes = [
  {
    label: "Esewa",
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

import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { InputwithDropdown } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { useForm } from "react-hook-form";

const TYPES = {
  PAN: "pan",
  VAT: "vat",
};

const panTypes = [
  { label: "Pan", value: TYPES.PAN },
  { label: "Vat", value: TYPES.VAT },
];

export default function InputOTPDemo() {
  const form = useForm({
    defaultValues: {
      number: "",
      type: TYPES.PAN,
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            name="registrationNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pan/Vat</FormLabel>
                <InputwithDropdown options={panTypes} />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </Page>
  );
}

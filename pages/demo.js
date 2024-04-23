import { z } from "zod";
import { ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

export default function Demo() {
  let profileType = "lastName";

  let schema;

  if (profileType == "firstName") {
    schema = z.object({
      firstName: z.string().min(1, { message: "Please enter your first Name" }),
      // lastName: z.string().min(1, { message: "Please enter your last Name" }),
    });
  } else {
    schema = z.object({
      // firstName: z.string().min(1, { message: "Please enter your first Name" }),
      lastName: z.string().min(1, { message: "Please enter your last Name" }),
    });
  }

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <div className="space-y-6">
        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your first Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your last Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <ButtonWithLoader type="submit">Submit</ButtonWithLoader>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </Page>
  );
}

// DashboardLayoutWrapper(Demo);

import { useBusinessStore } from "@/stores/business";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useUpdateBusinessInfo } from "../queries-mutations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { BodyMd } from "@/components/ui/typography";
import { ButtonWithLoader } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/lib/next-i18next";

function PersonalProfileForm() {
  const { t } = useTranslation();
  const business = useBusinessStore((state) => state.business);

  const form = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, { message: t("profileNameIsRequired") }),
      }),
    ),
    defaultValues: {
      name: business.name ?? "",
    },
  });

  const { mutate: updateBusinessFn, isPending } = useUpdateBusinessInfo({
    onError: ({ response }) => {
      const backEndToFrontendMap = {
        name: "name",
      };

      const errorObject = response?.data?.detail;
      for (let key of Object.keys(errorObject)) {
        form.setError(
          backEndToFrontendMap[key],
          {
            type: "custom",
            message: errorObject[key][0],
          },
          { shouldFocus: true },
        );
      }
    },
  });

  function onSubmit(values) {
    const formData = new FormData();
    formData.append("idx", business.idx);
    formData.append("name", values.name);
    updateBusinessFn(formData);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="border border-soft px-6 bg-background rounded-4"
      >
        <div className="py-4">
          <BodyMd className="font-semibold">{t("basicInformation")}</BodyMd>
        </div>

        <div className="-mx-6 border-t border-soft p-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("profileName")}</FormLabel>
                <FormControl>
                  <Input
                    maxLength={100}
                    placeholder="enterYourProfileName"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex items-center justify-end -mx-6 px-6 py-4 border-t border-soft">
          <ButtonWithLoader type="submit" disabledAndLoading={isPending}>
            {t("saveDetails")}
          </ButtonWithLoader>
        </div>
      </form>
    </Form>
  );
}

export { PersonalProfileForm };

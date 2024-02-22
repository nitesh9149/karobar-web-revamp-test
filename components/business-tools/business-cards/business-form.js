"use client";
import {
  CallIcon,
  LocationIcon,
  MailIcon,
  PersonIcon,
  StoreIcon,
} from "@/components/icons";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { InputwithIcons } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { BusinessPhotoUpload } from "./business-photo-upload";
import { useContext } from "react";
import { BusinessContext } from "@/app/(dashboard)/business-tools/business-cards/page";

function BusinessForm() {
  const form = useForm({
    defaultValues: {
      yourName: "Ram Karki",
      businessName: "Hamro Pasal",
      businessAddress: "Itahari, Morang",
      contactNumber: "+977 9812345678",
      businessEmail: "contact@hamropasal.com",
      businessImage: null,
    },
  });
  const { setFormValues } = useContext(BusinessContext);
  form.watch((value) => {
    setFormValues(value);
  });
  return (
    <Form {...form}>
      <form>
        <div className="w-full md:max-w-[400px] flex flex-col gap-y-6">
          <FormField
            name="yourName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Name</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<PersonIcon />}
                    placeholder="Enter your name"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            name="businessName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Name</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<StoreIcon />}
                    placeholder="Enter business name"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            name="businessAddress"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Address</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<LocationIcon />}
                    placeholder="Enter business address"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            name="contactNumber"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Number</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<CallIcon />}
                    placeholder="Enter your contact number"
                    maxLength="15"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            name="businessEmail"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Email</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<MailIcon />}
                    placeholder="Enter business email"
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="businessImage"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormControl>
                  <BusinessPhotoUpload
                    value={value}
                    onChange={(e) => {
                      if (!e.target?.files?.length > 0) return;
                      onChange(e.target.files[0]);
                    }}
                    removeFile={() => {
                      onChange(null);
                    }}
                    type="file"
                    accept="image/*"
                    {...rest}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
}

export { BusinessForm };

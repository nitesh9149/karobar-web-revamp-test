"use client";
import React from "react";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";

const partyTypes = ["Customer", "Supplier"];

export default function DashboardPage() {
  const form = useForm({
    defaultValues: {
      partyType: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            name="partyType"
            control={form.control}
            rules={{ required: "Party Type is Required" }}
            render={({ field: { value, onChange, ...otherField } }) => (
              <FormItem>
                <FormLabel id="partyTypeLabel">Party Type</FormLabel>
                <FormControl>
                  <ButtonRadioGroup
                    aria-labelledby="partyTypeLabel"
                    value={value}
                    onValueChange={onChange}
                  >
                    {partyTypes.map((partyType) => (
                      <ButtonRadioItem
                        key={partyType}
                        intent={
                          value === partyType ? "primaryAccent" : "outline"
                        }
                        value={partyType}
                      >
                        {partyType}
                      </ButtonRadioItem>
                    ))}
                  </ButtonRadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <button>Submit</button>
        </form>
      </Form>
    </div>
  );
}

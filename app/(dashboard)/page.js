"use client";
import { Button } from "@/components/ui/button";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import React from "react";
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
            render={({ field: { value, onChange } }) => {
              console.log({ value, onChange });
              return (
                <FormItem>
                  <FormLabel>Nice body</FormLabel>
                  <FormControl>
                    <ButtonRadioGroup value={value} onValueChange={onChange}>
                      {partyTypes.map((partyType) => (
                        <ButtonRadioItem
                          intent={
                            value === partyType ? "primaryAccent" : "secondary"
                          }
                          value={partyType}
                          key={partyType}
                        >
                          {partyType}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <Button typ="submit">Submit</Button>
        </form>
      </Form>
    </div>
  );
}

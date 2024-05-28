import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/components/ui/combobox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Page } from "@/components/ui/page";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import React, { forwardRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({ product: z.string().min(1, { message: "please" }) });

export default function DemoPage() {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      product: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <Form {...form}>
        <form
          className="flex flex-col gap-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            name="product"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Person: </FormLabel>
                <ComboBox {...field} />
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit">Submit</Button>
        </form>
      </Form>
    </Page>
  );
}

const ComboBox = forwardRef(function ({ value, onChange, ...props }, ref) {
  const [query, setQuery] = useState("");

  const { data: products, isLoading } = useQuery({
    queryKey: ["product", "list"],
    queryFn: async () => {
      const response = await axios.get("https://fakestoreapi.com/products");
      return response.data;
    },
    staleTime: Infinity,
  });

  const filteredProducts =
    query === ""
      ? products
      : products.filter((product) => {
          return product.title.toLowerCase().includes(query.toLowerCase());
        });

  return (
    <div>
      <Combobox value={value} onChange={onChange}>
        <FormControl>
          <ComboboxInput
            ref={ref}
            intent="transparent"
            placeholder="Enter a Person"
            displayValue={(product) => product?.title}
            onChange={(event) => setQuery(event.target.value)}
            {...props}
          />
        </FormControl>

        <ComboboxContent sameAsInputWidth>
          {isLoading ? (
            <p>loading...</p>
          ) : filteredProducts.length ? (
            filteredProducts.map((product) => (
              <ComboboxItem key={product.id} value={product.title}>
                {product.title}
              </ComboboxItem>
            ))
          ) : (
            <p>No Results Found</p>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
});

ComboBox.displayName = "CustomComboBox";

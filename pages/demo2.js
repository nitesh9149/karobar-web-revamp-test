import React from "react";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

function useProducts() {
  return useQuery({
    queryKey: ["product", "list", { search: "", sortBy: null }],
    queryFn: async () => {
      const response = await fetch("https://fakestoreapi.com/products");
      const products = await response.json();
      return products;
    },
  });
}

export default function Demo2() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useProducts();
  return (
    <Page>
      {isLoading ? (
        "loading..."
      ) : (
        <section>
          <Button
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["product", "list", { search: "" }],
              })
            }
          >
            Invalidate
          </Button>
          <ul>
            {data?.map((product) => (
              <li key={product.id}>
                <h2>{product.title}</h2>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);

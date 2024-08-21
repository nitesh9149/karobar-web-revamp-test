import React, { useState } from "react";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ImageGridWithPreviews } from "@/components/image-preview";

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
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: products } = useProducts();

  const images = products?.map((product) => product.image);

  console.log({ open });

  return (
    <Page>
      <Dialog
        open={dialogOpen}
        onOpenChange={(dialOpen) => {
          setDialogOpen(dialOpen);
        }}
      >
        <DialogTrigger asChild>
          <Button>Trigger</Button>
        </DialogTrigger>
        <DialogContentBasic
          onEscapeKeyDown={(event) => {
            if (open) {
              event.preventDefault();
            }
          }}
          onPointerDownOutside={(event) => {
            if (open) {
              event.preventDefault();
            }
          }}
          onInteractOutside={(event) => {
            if (open) {
              event.preventDefault();
            }
          }}
          className="max-w-5xl"
          title="Product Images"
        >
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Laborum
            saepe quis temporibus corrupti. Et illo placeat nostrum voluptas
            delectus accusamus tempora ea minima. Laborum, rerum totam!
            Reprehenderit, laborum? Ea, officia.
          </p>

          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Laborum
            saepe quis temporibus corrupti. Et illo placeat nostrum voluptas
            delectus accusamus tempora ea minima. Laborum, rerum totam!
            Reprehenderit, laborum? Ea, officia.
          </p>
          <ImageGridWithPreviews
            onClose={() => setOpen(false)}
            onOpen={() => setOpen(true)}
            images={images}
          />
        </DialogContentBasic>
      </Dialog>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);

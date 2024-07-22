import React, { useState } from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import {
  useCreateOrUpdatePartyCategory,
  usePartyCategories,
} from "@/features/parties/queries-mutations";
import { Page } from "@/components/ui/page";
import { PlusIcon } from "@/components/icons";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";

function DemoIndexPage() {
  return (
    <Page>
      <Dialog>
        <DialogTrigger>Trigger</DialogTrigger>

        <DialogContentBasic></DialogContentBasic>
      </Dialog>
    </Page>
  );
}

DashboardLayoutWrapper(DemoIndexPage);
export default DemoIndexPage;

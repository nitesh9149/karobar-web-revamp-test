import { useState } from "react";
import { Dialog, DialogContentBordered, DialogTrigger } from "../ui/dialog";
import { AddEditPartyForm } from "./add-update-party-form";

function AddEditPartyWithCustomField({ mode = "add", onOpenChange, children }) {
  const [customFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
  return (
    <Dialog
      onOpenChange={(open) => {
        onOpenChange?.(open);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={mode === "edit" ? "Update Party" : "Add New Party"}
        className="max-w-[850px]"
        hidden={customFieldDialogOpen}
      >
        <AddEditPartyForm
          mode={mode}
          customFieldDialogOpen={customFieldDialogOpen}
          setCustomFieldDialogOpen={setCustomFieldDialogOpen}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddEditPartyWithCustomField };

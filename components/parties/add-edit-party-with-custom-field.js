import { useState } from "react";
import { Dialog, DialogContentBordered, DialogTrigger } from "../ui/dialog";
import { AddEditPartyForm } from "./add-update-party-form";

function AddEditPartyWithCustomField({ mode = "add", onOpenChange, children }) {
  const [addEditPartyDialogOpen, setAddEditPartyDialogOpen] = useState(false);
  const [customFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
  return (
    <Dialog
      open={addEditPartyDialogOpen}
      onOpenChange={(open) => {
        setAddEditPartyDialogOpen(open);
        console.log("is this okay to run??");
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
          afterSuccess={() => {
            // For now call onOpenChange  on success
            onOpenChange?.(false);
            setAddEditPartyDialogOpen(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddEditPartyWithCustomField };

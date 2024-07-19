import { useState } from "react";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditPartyForm } from "./add-update-party-form";

function AddEditPartyWithCustomField({
  editMode = false,
  onOpenChange,
  children,
}) {
  const [addEditPartyDialogOpen, setAddEditPartyDialogOpen] = useState(false);
  const [customFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
  return (
    <Dialog
      open={addEditPartyDialogOpen}
      onOpenChange={(open) => {
        setAddEditPartyDialogOpen(open);
        onOpenChange?.(open);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={editMode ? "Update Party" : "Add New Party"}
        className="max-w-[850px]"
        hidden={customFieldDialogOpen}
      >
        <AddEditPartyForm
          editMode={editMode}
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

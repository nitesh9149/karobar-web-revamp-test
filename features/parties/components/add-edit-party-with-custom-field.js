import { useRef, useState } from "react";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditPartyForm } from "./add-update-party-form";

function AddEditPartyWithCustomField({
  editMode = false,
  saveAndAddNew,
  open,
  onOpenChange,
  children,
}) {
  const isControlledRef = useRef(
    typeof open === "boolean" && typeof onOpenChange === "function"
  );

  const [addEditPartyDialogOpen, setAddEditPartyDialogOpen] = useState(false);
  const [customFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
  return (
    <Dialog
      open={isControlledRef.current ? open : addEditPartyDialogOpen}
      onOpenChange={(open) => {
        if (!isControlledRef.current) {
          setAddEditPartyDialogOpen(open);
        }
        onOpenChange?.(open);
      }}
    >
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContentBordered
        title={editMode ? "Update Party" : "Add New Party"}
        className="max-w-[850px]"
        hidden={customFieldDialogOpen}
      >
        <AddEditPartyForm
          saveAndAddNew={saveAndAddNew}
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

import { useRef, useState } from "react";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditPartyForm } from "./add-update-party-form";
import { useTranslation } from "next-i18next";

function AddEditPartyWithCustomField({
  editMode = false,
  saveAndAddNew,
  open,
  onOpenChange,
  redirectAfter,
  children,
}) {
  const isControlledRef = useRef(
    typeof open === "boolean" && typeof onOpenChange === "function",
  );

  const { t } = useTranslation();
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
        className="max-w-[850px]"
        title={t(editMode ? "updateParty" : "addNewParty")}
        hidden={customFieldDialogOpen}
      >
        <AddEditPartyForm
          saveAndAddNew={saveAndAddNew}
          redirectAfter={redirectAfter}
          editMode={editMode}
          customFieldDialogOpen={customFieldDialogOpen}
          setCustomFieldDialogOpen={setCustomFieldDialogOpen}
          afterSuccess={() => {
            onOpenChange?.(false);
            setAddEditPartyDialogOpen(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddEditPartyWithCustomField };

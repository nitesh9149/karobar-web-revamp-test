import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuIcon,
} from "@/components/ui/dropdown-menu";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { EditIcon, ManagePartyIcon, TrashIcon } from "@/components/icons";
import { useRouter } from "next/router";
import { Fragment, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddEditPartyWithCustomField } from "./add-edit-party-with-custom-field";
import { useDeleteParty } from "../queries-mutations";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

function ManagePartyDropdownMenu({ canDelete = false, partyType }) {
  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();
  const [deletePartyDialogOpen, setDeletePartyDialogOpen] = useState(false);
  const onDropdownSelect = (e) => e.preventDefault();

  const isPermissionEditParty = useStaffPermissionCheck(
    partyType === "customer" ? "edit_customer" : "edit_supplier"
  );

  const isPermissionDeleteParty = useStaffPermissionCheck(
    partyType === "customer" ? "delete_customer" : "delete_supplier"
  );

  if (!isPermissionEditParty && !isPermissionDeleteParty) return null;

  return (
    <Fragment>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button iconStart={ManagePartyIcon} intent="outline" size="2">
            Manage Party
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent hidden={dialogOpen}>
          <DropdownMenuLabel>Manage Party</DropdownMenuLabel>

          {isPermissionEditParty && (
            <AddEditPartyWithCustomField
              editMode
              onOpenChange={handleDialogItemOpenChange}
            >
              <DropdownMenuItem
                onSelect={(e) => {
                  onDropdownSelect(e);
                  mixpanel.trackViewPartyAction({ edit: true });
                }}
              >
                <DropdownMenuIcon>
                  <EditIcon />
                </DropdownMenuIcon>
                Edit Party
              </DropdownMenuItem>
            </AddEditPartyWithCustomField>
          )}

          {isPermissionDeleteParty && (
            <AlertDialog
              open={deletePartyDialogOpen}
              onOpenChange={(open) => {
                setDeletePartyDialogOpen(open);
                handleDialogItemOpenChange(open);
              }}
            >
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  intent="error"
                  onSelect={(e) => {
                    onDropdownSelect(e);
                    mixpanel.trackViewPartyAction({ deleteAction: true });
                  }}
                >
                  <DropdownMenuIcon>
                    <TrashIcon />
                  </DropdownMenuIcon>
                  Delete Party
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <DeletePartyAlertDialog
                canDelete={canDelete}
                afterSuccess={() => setDeletePartyDialogOpen(false)}
              />
            </AlertDialog>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </Fragment>
  );
}

function DeletePartyAlertDialog({ canDelete, afterSuccess }) {
  const { toast } = useToast();
  const router = useRouter();
  const partyId = router.query.id;

  const { isPending, mutate: deletePartyFn } = useDeleteParty({
    onSuccess(data) {
      toast({
        title: data.detail,
      });
      afterSuccess();
      // we want to restrict user from going to the delete party
      // So replace the current history
      router.replace("/parties");
    },
  });

  return (
    <AlertDialogContentBasic
      title={canDelete ? "Delete Party?" : "Cannot Delete This Party"}
      description={
        canDelete
          ? "Are you sure you want to delete this party?"
          : "You can't delete this party because there are transactions linked to it. Please remove or settle the transactions before deleting the party."
      }
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            {canDelete ? "No, Keep" : "Okay, Got It"}
          </Button>
        </AlertDialogCancel>

        {canDelete && (
          <ButtonWithLoader
            size="2"
            intent="danger"
            disabledAndLoading={isPending}
            onClick={() => deletePartyFn(partyId)}
          >
            Yes, Delete
          </ButtonWithLoader>
        )}
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
}

export { ManagePartyDropdownMenu };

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
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "../ui/button";
import { EditIcon, ManagePartyIcon, TrashIcon } from "../icons";
import { useDeleteParty } from "@/query-mutations/parties";
import { useRouter } from "next/router";
import { Fragment, useState } from "react";
import { AddEditPartyFlowWithCustomField } from "./add-update-party-with-custom-field";

function ManagePartyDropdownMenu({ settled }) {
  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();
  const [editPartyDialogOpen, setEditPartyDialogOpen] = useState(false);

  const router = useRouter();
  const partyId = router.query.id;
  const onDropdownSelect = (e) => e.preventDefault();

  const { isPending, mutate: deletePartyFn } = useDeleteParty(partyId, {
    onSuccess(data) {
      console.log({ data });
      router.push("/parties");
    },
  });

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
          <DropdownMenuItem
            onSelect={() => {
              setEditPartyDialogOpen(true);
            }}
          >
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Party
          </DropdownMenuItem>
          <AlertDialog onOpenChange={handleDialogItemOpenChange}>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem onSelect={onDropdownSelect} intent="error">
                <DropdownMenuIcon>
                  <TrashIcon />
                </DropdownMenuIcon>
                Delete Party
              </DropdownMenuItem>
            </AlertDialogTrigger>

            <AlertDialogContentBasic
              title={settled ? "Delete Party?" : "Cannot Delete This Party"}
              description={
                settled
                  ? "Are you sure you want to delete this party?"
                  : "You can't delete this party because there are transactions linked to it. Please remove or settle the transactions before deleting the party."
              }
            >
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button size="2" intent="outline">
                    {settled ? "No, Keep" : "Okay, Got It"}
                  </Button>
                </AlertDialogCancel>

                {settled && (
                  <AlertDialogAction asChild>
                    <ButtonWithLoader
                      size="2"
                      intent="danger"
                      disabledAndLoading={isPending}
                      onClick={() => deletePartyFn(partyId)}
                    >
                      Yes, Delete
                    </ButtonWithLoader>
                  </AlertDialogAction>
                )}
              </AlertDialogFooter>
            </AlertDialogContentBasic>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddEditPartyFlowWithCustomField
        mode="edit"
        isPartyModalOpen={editPartyDialogOpen}
        setPartyModelOpen={setEditPartyDialogOpen}
      />
    </Fragment>
  );
}

export { ManagePartyDropdownMenu };

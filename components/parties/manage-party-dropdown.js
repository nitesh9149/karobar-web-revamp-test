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
import { Button, ButtonWithLoader } from "../ui/button";
import { EditIcon, ManagePartyIcon, TrashIcon } from "../icons";
import { useDeleteParty } from "@/query-mutations/parties";
import { useRouter } from "next/router";
import { Fragment, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { AddEditPartyWithCustomField } from "./add-edit-party-with-custom-field";

function ManagePartyDropdownMenu({ canDelete = false }) {
  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();
  const [deletePartyDialogOpen, setDeletePartyDialogOpen] = useState(false);
  const onDropdownSelect = (e) => e.preventDefault();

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

          <AddEditPartyWithCustomField
            editMode
            onOpenChange={handleDialogItemOpenChange}
          >
            <DropdownMenuItem onSelect={onDropdownSelect}>
              <DropdownMenuIcon>
                <EditIcon />
              </DropdownMenuIcon>
              Edit Party
            </DropdownMenuItem>
          </AddEditPartyWithCustomField>

          <AlertDialog
            open={deletePartyDialogOpen}
            onOpenChange={(open) => {
              setDeletePartyDialogOpen(open);
              handleDialogItemOpenChange(open);
            }}
          >
            <AlertDialogTrigger asChild>
              <DropdownMenuItem onSelect={onDropdownSelect} intent="error">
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
        </DropdownMenuContent>
      </DropdownMenu>
    </Fragment>
  );
}

// function DeletePartyAlertDialog({ afterSuccess }) {
//   const { toast } = useToast();
//   const router = useRouter();
//   const partyId = router.query.id;

//   const { isPending, mutate: deletePartyFn } = useDeleteParty({
//     onSuccess(data) {
//       toast({
//         title: data.detail,
//       });
//       afterSuccess();
//       // we want to restrict user from going to the delete party
//       // So replace the current history
//       router.replace("/parties");
//     },
//   });

//   return (
//     <AlertDialogContentBasic
//       title="Delete Party?"
//       description="Are you sure you want to delete this party?"
//     >
//       <AlertDialogFooter>
//         <AlertDialogCancel asChild>
//           <Button size="2" intent="outline">
//             No, Keep
//           </Button>
//         </AlertDialogCancel>

//         <ButtonWithLoader
//           size="2"
//           intent="danger"
//           disabledAndLoading={isPending}
//           onClick={() => deletePartyFn(partyId)}
//         >
//           Yes, Delete
//         </ButtonWithLoader>
//       </AlertDialogFooter>
//     </AlertDialogContentBasic>
//   );
// }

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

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
import { useTranslation } from "@/lib/next-i18next";

function ManagePartyDropdownMenu({ canDelete = false, partyType }) {
  const {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  } = useDialogWithDropdown();
  const { t } = useTranslation();
  const [deletePartyDialogOpen, setDeletePartyDialogOpen] = useState(false);
  const onDropdownSelect = (e) => e.preventDefault();

  const isPermissionEditParty = useStaffPermissionCheck(
    partyType === "customer" ? "edit_customer" : "edit_supplier",
  );

  const isPermissionDeleteParty = useStaffPermissionCheck(
    partyType === "customer" ? "delete_customer" : "delete_supplier",
  );

  if (!isPermissionEditParty && !isPermissionDeleteParty) return null;

  return (
    <Fragment>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button iconStart={ManagePartyIcon} intent="outline" size="2">
            {t("manageParty")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent hidden={dialogOpen}>
          <DropdownMenuLabel>{t("manageParty")}</DropdownMenuLabel>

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
                {t("editParty")}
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
                  {t("deleteParty")}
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
  const router = useRouter();
  const { t } = useTranslation();
  const { toast } = useToast();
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
      title={canDelete ? `${t("deleteParty")}?` : t("cannotDeleteParty")}
      description={
        canDelete
          ? `${t("deletePartyConfirm")}?`
          : t("cannotDeletePartyDueToTransactions")
      }
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            {t(canDelete ? "noKeep" : "okayGotIt")}
          </Button>
        </AlertDialogCancel>

        {canDelete && (
          <ButtonWithLoader
            size="2"
            intent="danger"
            disabledAndLoading={isPending}
            onClick={() => deletePartyFn(partyId)}
          >
            {t("yesDelete")}
          </ButtonWithLoader>
        )}
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
}

export { ManagePartyDropdownMenu };

import React from "react";
import { ChevronDown, ImportIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AddEditPartyWithCustomField } from "./add-edit-party-with-custom-field";
import { useRouter } from "next/router";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";

export function AddPartyBtnGroup() {
  const router = useRouter();
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPermissionImportBulk = useStaffPermissionCheck("import_bulk");

  const isPermissionCreateCustomer = useStaffPermissionCheck("create_customer");

  const isPermissionCreateSupplier = useStaffPermissionCheck("create_supplier");

  if (!isPermissionCreateCustomer && !isPermissionCreateSupplier) return null;

  return (
    <div className="flex">
      <AddEditPartyWithCustomField>
        <Button
          size="2"
          iconStart={PlusIcon}
          className={
            isPersonalFinance || !isPermissionImportBulk
              ? ""
              : "rounded-tr-none rounded-br-none"
          }
        >
          {t("addParty")}
        </Button>
      </AddEditPartyWithCustomField>

      {!isPersonalFinance && isPermissionImportBulk && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              size="2"
              label="Import Parties"
              className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
            >
              <ChevronDown />
            </IconButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                router.push("/import-data/parties");
              }}
            >
              <DropdownMenuIcon>
                <ImportIcon />
              </DropdownMenuIcon>
              {t("importParties")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

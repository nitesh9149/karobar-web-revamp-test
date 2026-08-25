import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Avatar from "./avatar";
import { BodyMd } from "./ui/typography";
import { ChevronDown, LogoutIcon, PersonIcon } from "./icons";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { LogoutAlertDialog } from "./logout-alert-dialog";
import { useRouter } from "next/router";
import { useUserStore } from "@/stores/user";
import { useTranslation } from "next-i18next";
import { isCurrentBusinessArchived } from "@/utils";

function UserProfileDropdown() {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger className="group h-10 flex items-center gap-x-2 hover:bg-surface-hover p-2 rounded-4 min-w-0 max-w-[180px]">
        <Avatar
          size="2"
          className="w-8 h-8 shrink-0"
          src={user.photo}
          fallback={user.fullName.slice(0, 1)}
        />
        <BodyMd
          className="font-medium truncate"
          as="span"
          title={user.fullName}
        >
          {user.fullName}
        </BodyMd>
        <ChevronDown className="text-icon-icon group-hover:text-icon-hover shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent hidden={dialogOpen}>
        {!isCurrentBusinessArchived() && (
          <>
            <DropdownMenuItem
              onSelect={() => router.push("/settings/my-account")}
            >
              <DropdownMenuIcon>
                <PersonIcon />
              </DropdownMenuIcon>
              {t("myProfile")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <LogoutAlertDialog onOpenChange={handleDialogItemOpenChange}>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()} intent="error">
            <DropdownMenuIcon>
              <LogoutIcon />
            </DropdownMenuIcon>
            {t("logOut")}
          </DropdownMenuItem>
        </LogoutAlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { UserProfileDropdown };

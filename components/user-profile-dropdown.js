import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useAuth } from "@/context/auth";
import Avatar from "./avatar";
import { BodyMd } from "./ui/typography";
import { ChevronDown, LogoutIcon, PersonIcon } from "./icons";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { LogoutAlertDialog } from "./logout-alert-dialog";
import { useRouter } from "next-nprogress-bar";

function UserProfileDropdown() {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const { user } = useAuth();
  const router = useRouter();
  if (!user?.name) return null;
  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger className="group h-10 flex items-center gap-x-2 hover:bg-surface-hover p-2 rounded-4">
        <Avatar
          size="2"
          className="w-8 h-8"
          src={user.photo}
          fallback={user.name.slice(0, 1)}
        />
        <BodyMd className="font-medium" as="span">
          {user.name}
        </BodyMd>
        <ChevronDown className="text-icon-icon group-hover:text-icon-hover" />
      </DropdownMenuTrigger>
      <DropdownMenuContent hidden={dialogOpen}>
        <DropdownMenuItem onSelect={() => router.push("/settings/my-account")}>
          <DropdownMenuIcon>
            <PersonIcon />
          </DropdownMenuIcon>
          My Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <LogoutAlertDialog onOpenChange={handleDialogItemOpenChange}>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()} intent="error">
            <DropdownMenuIcon>
              <LogoutIcon />
            </DropdownMenuIcon>
            Logout
          </DropdownMenuItem>
        </LogoutAlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { UserProfileDropdown };

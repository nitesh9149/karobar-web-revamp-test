import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { InviteLink, InviteLinkDialogContent } from "./invite-link-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { LockIcon, TrashIcon, ViewStaffReportIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ManageStaffsDialogs } from "./manage-staffs-dialogs";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useToast } from "@/hooks/use-toast";
import { useDeleteStaff } from "@/features/staffs/queries-mutations";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DateTooltip } from "@/components/date-tooltip";
import { rolePermissions } from "@/data/roles-permissions";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useUserStore } from "@/stores/user";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useRouter } from "next/router";

export const StaffsTable = ({
  staffsList,
  isLoading,
  isFetching,
  fetchNextPage,
  isFetchingNextPage,
  staffsCount,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const role = useBusinessStore((state) => state.role);
  const isAdmin = role === "admin";
  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: staffsList?.length,
      totalDbRowCount: staffsCount,
    });

  const isPermissionDeleteStaff = useStaffPermissionCheck("delete_staff");

  return (
    <>
      <Table
        ref={tableContainerRef}
        onTableContainerScroll={fetchMoreOnBottomReached}
      >
        <TableHeader>
          <TableRow>
            <TableHead>{t("staffName")}</TableHead>
            <TableHead>{t("role")}</TableHead>
            <TableHead>{t("status")}</TableHead>
            <TableHead>{t("joinedDate")}</TableHead>
            <TableHead>{t("action")}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {!isLoading ? (
            staffsList.map(
              ({
                idx,
                name,
                user,
                role,
                role_title,
                status,
                meta,
                status_title,
                joined_on,
                invitation_code,
              }) => {
                const viewStaffReportButton = isAdmin &&
                  !isPersonalFinance &&
                  status === "accepted" && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <IconButton
                          label="View Staff Report"
                          intent="ghost"
                          onClick={() =>
                            router.push(
                              `/reports/staff-report?staff=${idx}&name=${encodeURIComponent(
                                name ?? "",
                              )}`,
                            )
                          }
                        >
                          <ViewStaffReportIcon />
                        </IconButton>
                      </TooltipTrigger>
                      <TooltipContent title="viewStaffReport" />
                    </Tooltip>
                  );

                return (
                  <TableRow key={idx}>
                    <TableCell className="max-w-[400px]">{name}</TableCell>
                    <TableCell>{role_title}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1.5">
                        <Badge
                          intent={
                            status == "accepted"
                              ? "primarySoft"
                              : status == "pending"
                                ? "orangeSoft"
                                : "errorSoft"
                          }
                        >
                          {status_title}
                        </Badge>
                        {status == "pending" && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                size="2"
                                className="p-0"
                                intent="plain"
                                onClick={() => {
                                  mixpanel.trackViewStaffAction({ link: true });
                                }}
                              >
                                {t("sendInviteLink")}
                              </Button>
                            </DialogTrigger>
                            <InviteLinkDialogContent>
                              <InviteLink
                                name={name}
                                invitationCode={invitation_code}
                              />
                            </InviteLinkDialogContent>
                          </Dialog>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {joined_on ? (
                        <DateTooltip date={joined_on} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                    <TableCell>
                      {role == "admin" ? (
                        <div className="flex gap-2 items-center">
                          {viewStaffReportButton}
                          <IconButton label="No Permission" intent="ghost">
                            <LockIcon />
                          </IconButton>
                        </div>
                      ) : (
                        <div className="flex gap-2 items-center">
                          {viewStaffReportButton}
                          <ManageStaffsDialogs
                            isEditMode={true}
                            staffDetails={{
                              idx: idx,
                              name: name,
                              role: role,
                              staffPermissions: meta?.permissions || [],
                            }}
                            rolePermissions={{ ...rolePermissions }}
                          />
                          {isPermissionDeleteStaff && (
                            <RemoveStaffDialog
                              idx={idx}
                              name={name}
                              user={user}
                              roleTitle={role_title}
                            />
                          )}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              },
            )
          ) : (
            <TableSkeleton col={5} row={20} />
          )}
          {isFetchingNextPage && <TableSkeleton row={5} col={5} />}
        </TableBody>
      </Table>
    </>
  );
};

const RemoveStaffDialog = ({ idx, user, name, roleTitle }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const userIdx = useUserStore((state) => state.user.idx);

  const { isPending, mutate } = useDeleteStaff({
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? t("somethingWentWrong"),
      });
    },

    onSuccess() {
      toast({
        title: t("staffDeletedSuccessfully"),
      });

      // When user associated with staff is same as of
      // currently logged in user, reload application
      // (middleware will handle rest of the part)
      if (user === userIdx) {
        // Currently logged in user just got removed from selected business, So we need to remove the business idx
        // which get's sent along to server
        window.location.reload();
      }
    },
  });

  function removeStaff() {
    mutate(idx);
  }
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              size="2"
              intent="ghost"
              onClick={() => {
                mixpanel.trackViewStaffAction({ del: true });
              }}
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="removeStaff" />
      </Tooltip>
      <AlertDialogContentBasic
        className="lg:max-w-md"
        title={`${t("removeStaff")}?`}
        description={`${t("removeStaffConfirm", { name, role: roleTitle })}`}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <ButtonWithLoader
              size="2"
              intent="outline"
              onClick={removeStaff}
              disabledAndLoading={isPending}
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          </AlertDialogCancel>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

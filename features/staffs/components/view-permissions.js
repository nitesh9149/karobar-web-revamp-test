import React, { useEffect } from "react";
import {
  Dialog,
  DialogBack,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodyMd, HeadingSm } from "@/components/ui/typography";
import { CheckIcon, EditIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import {
  EditPermissionsDialogContent,
  EditPermissionsForm,
} from "./edit-permissions-form";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import PermissionCardForThreeColLayout from "./permission-card";

const ViewPermissionsDialogContent = ({
  title,
  leadingNode,
  children,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      className="max-w-[1080px]"
      title={t(title)}
      leadingNode={leadingNode}
      {...props}
    >
      {children}
    </DialogContentBordered>
  );
};

const ViewPermissions = ({
  selectedRole,
  rolePermissionsList,
  permissionsList,
  setRolePermissionValues,
  showEditPermissionsDialog,
  setShowEditPermissionsDialog,
  ...props
}) => {
  const { t } = useTranslation();
  useEffect(() => {
    mixpanel.trackViewPermissionsDialog();
  }, []);

  return (
    <div {...props}>
      <DialogContentBorderedScrollableArea>
        <div className="border-collapse grid grid-cols-3 bg-secondary overflow-hidden">
          {permissionsList?.map(({ idx, title, permissions }, index) => (
            <PermissionCardForThreeColLayout
              key={idx}
              index={index}
              count={permissionsList.length}
            >
              <HeadingSm>{title}</HeadingSm>
              <ul>
                {permissions.map(({ idx, title, code }) => (
                  <li
                    key={idx}
                    className={cn(
                      "flex items-center gap-3 text-default-tertiary py-2",
                      code && "text-default",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "text-icon-primary",
                        !rolePermissionsList.includes(code) &&
                          "text-icon-disabled",
                      )}
                    >
                      {rolePermissionsList.includes(code) ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <mask
                            id="mask0_6347_25559"
                            style={{ maskType: "alpha" }}
                            width="24"
                            height="24"
                            x="0"
                            y="0"
                            maskUnits="userSpaceOnUse"
                          >
                            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                          </mask>
                          <g mask="url(#mask0_6347_25559)">
                            <path
                              fill="currentColor"
                              d="M9.55 15.15l8.475-8.475c.2-.2.437-.3.712-.3.275 0 .513.1.713.3.2.2.3.438.3.713 0 .274-.1.512-.3.712l-9.2 9.2c-.2.2-.434.3-.7.3a.96.96 0 01-.7-.3L4.55 13a.93.93 0 01-.288-.713 1.02 1.02 0 01.313-.712c.2-.2.437-.3.712-.3.275 0 .513.1.713.3l3.55 3.575z"
                            ></path>
                          </g>
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <mask
                            id="mask0_6347_25591"
                            style={{ maskType: "alpha" }}
                            width="24"
                            height="24"
                            x="0"
                            y="0"
                            maskUnits="userSpaceOnUse"
                          >
                            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
                          </mask>
                          <g mask="url(#mask0_6347_25591)">
                            <path
                              fill="currentColor"
                              d="M12 13.399l-4.9 4.9a.948.948 0 01-.7.275.948.948 0 01-.7-.275.948.948 0 01-.274-.7c0-.284.091-.517.275-.7l4.9-4.9-4.9-4.9a.948.948 0 01-.275-.7c0-.284.091-.517.275-.7a.948.948 0 01.7-.275c.283 0 .516.091.7.275l4.9 4.9 4.9-4.9a.948.948 0 01.7-.275c.283 0 .516.091.7.275a.948.948 0 01.275.7.948.948 0 01-.275.7l-4.9 4.9 4.9 4.9a.949.949 0 01.275.7.948.948 0 01-.275.7.948.948 0 01-.7.275.948.948 0 01-.7-.275l-4.9-4.9z"
                            ></path>
                          </g>
                        </svg>
                      )}
                    </span>
                    <BodyMd
                      className={cn(
                        "font-normal",
                        !rolePermissionsList.includes(code) &&
                          "text-default-secondary",
                      )}
                    >
                      {title}
                    </BodyMd>
                  </li>
                ))}
              </ul>
            </PermissionCardForThreeColLayout>
          ))}
        </div>
      </DialogContentBorderedScrollableArea>
      <DialogFooterBordered>
        <Dialog
          open={showEditPermissionsDialog}
          onOpenChange={setShowEditPermissionsDialog}
        >
          <DialogTrigger asChild>
            <Button intent="outline" iconStart={EditIcon}>
              {t("editPermission")}
            </Button>
          </DialogTrigger>
          <EditPermissionsDialogContent
            title={t("rolePermissions", {
              role: t(selectedRole.label),
            })}
            leadingNode={
              <DialogBack
                onClick={() => {
                  setShowEditPermissionsDialog(false);
                }}
              />
            }
          >
            <EditPermissionsForm
              role={selectedRole.value}
              rolePermissionsList={rolePermissionsList}
              permissionsList={permissionsList}
              setRolePermissionValues={setRolePermissionValues}
              savePermission={() => {
                setShowEditPermissionsDialog(false);
              }}
            />
          </EditPermissionsDialogContent>
        </Dialog>
        <DialogClose>
          <Button iconStart={CheckIcon}>{t("done")}</Button>
        </DialogClose>
      </DialogFooterBordered>
    </div>
  );
};

export { ViewPermissionsDialogContent, ViewPermissions };

import React from "react";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { BodyMd, HeadingSm } from "../ui/typography";
import { EditIcon } from "../icons";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const ViewPermissionsDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[1080px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const ViewPermissions = ({ onOpenEditDialog, ...props }) => {
  return (
    <div {...props}>
      <DialogContentBorderedScrollableArea>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-surface-disabled overflow-hidden">
          {new Array(6).fill().map((_, i) => (
            <div key={i} className="bg-secondary py-6 px-8">
              <HeadingSm className="py-">Parties</HeadingSm>
              <ul>
                {permissions.map(({ label, value, permission }) => (
                  <li
                    key={value}
                    className={cn(
                      "flex items-center gap-3 text-default-tertiary py-2",
                      permission && "text-default"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "text-icon-primary",
                        !permission && "text-icon-disabled"
                      )}
                    >
                      {permission ? (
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
                      weight="400"
                      className={cn(!permission && "text-default-secondary")}
                    >
                      {label}
                    </BodyMd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContentBorderedScrollableArea>
      <DialogFooterBordered>
        <Button
          onClick={onOpenEditDialog}
          intent="outline"
          iconStart={EditIcon}
        >
          Edit Permission
        </Button>
      </DialogFooterBordered>
    </div>
  );
};

const permissions = [
  { label: "Add", value: "add", permission: true },
  { label: "View", value: "view", permission: true },
  { label: "Edit", value: "edit", permission: false },
  { label: "Delete", value: "delete", permission: true },
];

export { ViewPermissionsDialogContent, ViewPermissions };

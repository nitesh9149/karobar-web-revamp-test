import React, { Fragment, useCallback, useState } from "react";
import { ScanQrCode } from "./scan-qr-code";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBase,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RedirectLoader } from "@/components/redirect-loader";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

export function LoginViaQrCode() {
  const { t } = useTranslation();
  const [id, setId] = useState(null);
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  const afterSuccess = useCallback(() => {
    setOpen(false);
    setSuccess(true);
  }, []);

  return (
    <Fragment>
      {!open && success && <RedirectLoader />}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            iconStart={ScanQrCodeIcon}
            style={{ backgroundColor: "var(--neutral-12)" }}
            className="text-inverse hover:opacity-95 active:opacity-100"
            onClick={() => {
              mixpanel.trackLogin("qr");
            }}
          >
            {t("loginByScanningQRCode")}
          </Button>
        </DialogTrigger>

        <DialogContentBase className="max-w-[500px]">
          <ScanQrCode id={id} updateId={setId} afterSuccess={afterSuccess} />
        </DialogContentBase>
      </Dialog>
    </Fragment>
  );
}

function ScanQrCodeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="none"
      viewBox="0 0 20 20"
      className="text-icon-inverse-secondary"
    >
      <g>
        <g fill="currentColor">
          <path d="M11.429 17.143h2.857V20h-2.857v-2.857z"></path>
          <path d="M17.143 17.143H20V20h-2.857v-2.857z"></path>
          <path d="M11.429 11.429h2.857v2.857h-2.857v-2.857z"></path>
          <path d="M14.286 14.286h2.857v2.857h-2.857v-2.857z"></path>
          <path d="M17.143 11.429H20v2.857h-2.857v-2.857z"></path>
          <path d="M0 2.857A2.857 2.857 0 012.857 0h2.857a2.857 2.857 0 012.857 2.857v2.857a2.857 2.857 0 01-2.857 2.857H2.857A2.857 2.857 0 010 5.714V2.857zM2.857 1.43c-.789 0-1.428.64-1.428 1.428v2.857c0 .79.64 1.429 1.428 1.429h2.857c.79 0 1.429-.64 1.429-1.429V2.857c0-.789-.64-1.428-1.429-1.428H2.857z"></path>
          <path d="M2.857 2.857h2.857v2.857H2.857V2.857z"></path>
          <path d="M0 14.286a2.857 2.857 0 012.857-2.857h2.857a2.857 2.857 0 012.857 2.857v2.857A2.857 2.857 0 015.714 20H2.857A2.857 2.857 0 010 17.143v-2.857zm2.857-1.429c-.789 0-1.428.64-1.428 1.429v2.857c0 .789.64 1.429 1.428 1.429h2.857c.79 0 1.429-.64 1.429-1.429v-2.857c0-.79-.64-1.429-1.429-1.429H2.857z"></path>
          <path d="M2.857 14.286h2.857v2.857H2.857v-2.857z"></path>
          <path d="M11.429 2.857A2.857 2.857 0 0114.286 0h2.857A2.857 2.857 0 0120 2.857v2.857a2.857 2.857 0 01-2.857 2.857h-2.857a2.857 2.857 0 01-2.857-2.857V2.857zm2.857-1.428c-.79 0-1.429.64-1.429 1.428v2.857c0 .79.64 1.429 1.429 1.429h2.857c.789 0 1.428-.64 1.428-1.429V2.857c0-.789-.64-1.428-1.428-1.428h-2.857z"></path>
          <path d="M14.286 2.857h2.857v2.857h-2.857V2.857z"></path>
        </g>
      </g>
    </svg>
  );
}

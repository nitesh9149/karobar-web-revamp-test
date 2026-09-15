import { DialogTitle, DialogCross } from "@/components/ui/dialog";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import QRCode from "react-qr-code";
import { cn } from "@/utils";
import { axios } from "@/lib/axios";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { useUserStore } from "@/stores/user";
import { useEncryptData } from "@/features/user/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { region } from "@/config/region";
import { getOtherRegionWebAppUrl } from "@/config/region/region-web-app";
import { useTranslation, Trans } from "@/lib/next-i18next";
import { Button } from "@/components/ui/button";

const SOCKET_BASE_URL = process.env.NEXT_PUBLIC_SOCKET_BASE_URL;

// The backend expires a QR uuid ~30-45s after issuing it, and a qr-verify
// socket that is already open is never told. Replace the QR well before that.
const QR_REFRESH_INTERVAL_MS = 20 * 1000;

// Keep the previous QR socket open briefly, so a scan that lands just as the
// QR is being replaced still logs the user in.
const PREVIOUS_QR_GRACE_PERIOD_MS = 5 * 1000;

// Stop asking for new QRs if the server keeps rejecting freshly issued ones.
const MAX_CONSECUTIVE_INVALID_UUIDS = 3;

export function ScanQrCode({ afterSuccess }) {
  const router = useRouter();
  const { t } = useTranslation();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);
  const { mutate: encryptDataFn } = useEncryptData();

  const [id, setId] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [qrRequestCount, setQrRequestCount] = useState(0);

  const isVerifyingRef = useRef(false);
  const invalidUuidCountRef = useRef(0);
  const verifySocketsRef = useRef(new Set());

  // Read through a ref so a re-render (e.g. a new router object) never tears
  // down the verify socket while we are waiting for the scan.
  const latestRef = useRef(null);
  latestRef.current = { router, afterSuccess, encryptDataFn, updateUserInfo };

  const requestNewQr = useCallback(() => {
    if (!isVerifyingRef.current) {
      setQrRequestCount((count) => count + 1);
    }
  }, []);

  const handleRetry = useCallback(() => {
    isVerifyingRef.current = false;
    invalidUuidCountRef.current = 0;
    setHasError(false);
    setId(null);
    setQrRequestCount((count) => count + 1);
  }, []);

  // Get a QR uuid. Runs again whenever a new QR is requested.
  useEffect(() => {
    let isActive = true;
    const ws = new WebSocket(`${SOCKET_BASE_URL}/qr-login/`);

    ws.addEventListener("open", () => {
      ws.send(JSON.stringify({ type: "get_uuid" }));
    });

    ws.addEventListener("message", (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "received_uuid") {
        setHasError(false);
        setId(data.uuid);
        ws.close();
      }
    });

    ws.addEventListener("error", () => {
      if (isActive) setHasError(true);
    });

    return () => {
      isActive = false;
      ws.close();
    };
  }, [qrRequestCount]);

  // Replace the QR before the backend expires it.
  useEffect(() => {
    if (!id || hasError) return;

    const timer = setTimeout(requestNewQr, QR_REFRESH_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [id, hasError, requestNewQr]);

  // Wait for the mobile app to verify the QR.
  useEffect(() => {
    if (!id) return;

    let isCurrent = true;
    const sockets = verifySocketsRef.current;
    const ws = new WebSocket(`${SOCKET_BASE_URL}/qr-verify/${id}/`);
    sockets.add(ws);

    ws.addEventListener("message", async (event) => {
      const { type, token } = JSON.parse(event.data);

      if (type === "connection_established") {
        invalidUuidCountRef.current = 0;
        return;
      }

      if (type === "invalid_uuid") {
        if (!isCurrent) return;

        invalidUuidCountRef.current += 1;
        if (invalidUuidCountRef.current >= MAX_CONSECUTIVE_INVALID_UUIDS) {
          setHasError(true);
        } else {
          requestNewQr();
        }
        return;
      }

      if (type !== "login_verified" || isVerifyingRef.current) return;

      isVerifyingRef.current = true;
      const { router, afterSuccess, encryptDataFn, updateUserInfo } =
        latestRef.current;

      try {
        const { data } = await axios.get("/user/", {
          headers: { Authorization: `Token ${token}` },
        });

        // Don't log in users of another country; send them to their own web app
        const otherRegionWebAppUrl = getOtherRegionWebAppUrl(
          data.country?.code,
        );

        if (otherRegionWebAppUrl) {
          window.location.replace(otherRegionWebAppUrl);
          return;
        }

        mixpanel.identify(data.idx, {
          name: data.full_name,
          email: data.email,
          phoneNumber: data.phone_number,
        });

        encryptDataFn(
          {
            unlocked: true,
          },
          {
            onSuccess() {
              // Save the token cookie before navigating. Middleware reads it on
              // the next request and would otherwise redirect back to /login.
              updateUserInfo({ ...data, token });

              const invitationCode = router.query.invitationCode;

              if (invitationCode) {
                router.replace(`/invitation/${invitationCode}`);
              } else if (data.businesses.length === 1) {
                Cookies.set(BUSINESS_IDX, data.businesses[0].business.idx, {
                  expires: 30,
                });
                router.replace("/");
              } else {
                router.replace("/choose-account");
              }

              afterSuccess();
            },
            onError() {
              isVerifyingRef.current = false;
              setHasError(true);
            },
          },
        );
      } catch {
        isVerifyingRef.current = false;
        setHasError(true);
      }
    });

    ws.addEventListener("error", () => {
      if (isCurrent) setHasError(true);
    });

    return () => {
      isCurrent = false;
      setTimeout(() => {
        ws.close();
        sockets.delete(ws);
      }, PREVIOUS_QR_GRACE_PERIOD_MS);
    };
  }, [id, requestNewQr]);

  // Close every verify socket immediately when the dialog closes.
  useEffect(() => {
    const sockets = verifySocketsRef.current;

    return () => {
      sockets.forEach((ws) => ws.close());
      sockets.clear();
    };
  }, []);

  return (
    <Fragment>
      <div className="flex items-center justify-between">
        <DialogTitle className="text-24 font-bold">
          {t("loginByScanningQRCode")}
        </DialogTitle>
        <DialogCross />
      </div>
      <div className="space-y-8 pt-4">
        <StepsToLoginWithQrCode />
        {hasError ? (
          <div className="border-2 inline-block border-transparent">
            <div className="w-[200px] aspect-square flex flex-col items-center justify-center gap-3 rounded-2 bg-surface p-4 text-center">
              <p className="text-14 text-default">{t("somethingWentWrong")}</p>
              <Button size="2" intent="outline" onClick={handleRetry}>
                {t("tryAgain")}
              </Button>
            </div>
          </div>
        ) : id ? (
          <div className="inline-block border-2 border-white">
            <QRCode
              style={{
                width: "200px",
                height: "200px",
              }}
              value={id}
            />
          </div>
        ) : (
          <div className="border-2 inline-block border-transparent">
            <div className="animate-pulse bg-surface-disabled w-[200px] aspect-square"></div>
          </div>
        )}
      </div>
    </Fragment>
  );
}

function StepsToLoginWithQrCode() {
  const { t } = useTranslation();

  return (
    <ol className="space-y-3 pl-6 list-decimal">
      <Step>{t("openMobileAppFill", { name: region.appName })}</Step>
      <Step>
        <Trans
          i18nKey="clickOnMoreAndSelectDesktopLoginFill"
          components={{
            bold: <strong />,
            desktop: (
              <span className="inline-flex translate-y-0.5 items-center justify-center rounded-2 text-primary bg-tertiary  w-6 h-6">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g id="&#240;&#159;&#166;&#134; icon &#34;Desktop&#34;">
                    <path
                      id="Vector"
                      d="M2.554 0.333496C1.32752 0.333496 0.333252 1.32776 0.333252 2.55425V9.21349C0.333252 10.44 1.32752 11.4342 2.554 11.4342H4.78031V12.5565H3.11583C2.80921 12.5566 2.56064 12.8051 2.56064 13.1118C2.56066 13.4183 2.80923 13.6668 3.11584 13.6668H10.8841C11.1908 13.6668 11.4393 13.4182 11.4393 13.1116C11.4393 12.805 11.1908 12.5565 10.8841 12.5565H9.21952V11.4342H11.437C12.6635 11.4342 13.6577 10.44 13.6577 9.21349V2.55425C13.6577 1.32776 12.6635 0.333496 11.437 0.333496H2.554ZM8.10914 11.4342H5.89069V12.5565H8.10914V11.4342ZM1.44363 2.55425C1.44363 1.941 1.94076 1.44387 2.554 1.44387H11.437C12.0503 1.44387 12.5474 1.941 12.5474 2.55425V9.21349C12.5474 9.8267 12.0503 10.3238 11.437 10.3238H2.554C1.94076 10.3238 1.44363 9.8267 1.44363 9.21349V2.55425Z"
                      fill="currentColor"
                    />
                  </g>
                </svg>
              </span>
            ),
            menu: (
              <span className="inline-flex translate-y-0.5 items-center justify-center rounded-2 text-primary bg-tertiary  w-6 h-6">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M3 7.5C2.725 7.5 2.48958 7.40208 2.29375 7.20625C2.09792 7.01042 2 6.775 2 6.5V3C2 2.725 2.09792 2.48958 2.29375 2.29375C2.48958 2.09792 2.725 2 3 2H6.5C6.775 2 7.01042 2.09792 7.20625 2.29375C7.40208 2.48958 7.5 2.725 7.5 3V6.5C7.5 6.775 7.40208 7.01042 7.20625 7.20625C7.01042 7.40208 6.775 7.5 6.5 7.5H3ZM3 14C2.725 14 2.48958 13.9021 2.29375 13.7063C2.09792 13.5104 2 13.275 2 13V9.5C2 9.225 2.09792 8.98958 2.29375 8.79375C2.48958 8.59792 2.725 8.5 3 8.5H6.5C6.775 8.5 7.01042 8.59792 7.20625 8.79375C7.40208 8.98958 7.5 9.225 7.5 9.5V13C7.5 13.275 7.40208 13.5104 7.20625 13.7063C7.01042 13.9021 6.775 14 6.5 14H3ZM9.5 7.5C9.225 7.5 8.98958 7.40208 8.79375 7.20625C8.59792 7.01042 8.5 6.775 8.5 6.5V3C8.5 2.725 8.59792 2.48958 8.79375 2.29375C8.98958 2.09792 9.225 2 9.5 2H13C13.275 2 13.5104 2.09792 13.7063 2.29375C13.9021 2.48958 14 2.725 14 3V6.5C14 6.775 13.9021 7.01042 13.7063 7.20625C13.5104 7.40208 13.275 7.5 13 7.5H9.5ZM9.5 14C9.225 14 8.98958 13.9021 8.79375 13.7063C8.59792 13.5104 8.5 13.275 8.5 13V9.5C8.5 9.225 8.59792 8.98958 8.79375 8.79375C8.98958 8.59792 9.225 8.5 9.5 8.5H13C13.275 8.5 13.5104 8.59792 13.7063 8.79375C13.9021 8.98958 14 9.225 14 9.5V13C14 13.275 13.9021 13.5104 13.7063 13.7063C13.5104 13.9021 13.275 14 13 14H9.5ZM3 6.5H6.5V3H3V6.5ZM9.5 6.5H13V3H9.5V6.5ZM9.5 13H13V9.5H9.5V13ZM3 13H6.5V9.5H3V13Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            ),
          }}
        />
      </Step>
      <Step>{t("pointPhoneAtScreenToScanQrCode")}</Step>
    </ol>
  );
}

function Step({ className, ...props }) {
  return (
    <li
      className={cn("text-18 text-default [&>strong]:font-medium", className)}
      {...props}
    />
  );
}

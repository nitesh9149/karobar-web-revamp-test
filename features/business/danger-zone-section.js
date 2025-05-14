import { ChevronDown } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { BodySm, HeadingSm } from "@/components/ui/typography";
import { useToggle } from "@/hooks/use-toggle";
import { useBusinessStore } from "@/stores/business";
import Link from "next/link";
import { useShallow } from "zustand/react/shallow";
import { useHandleStaffLeave } from "../staffs/queries-mutations";
import { useTranslation } from "react-i18next";

function DangerZoneSection() {
  const { t } = useTranslation();
  const [expanded, toggleExpanded] = useToggle(false);
  const { role, isPersonalFinance } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      isPersonalFinance: state.business.isPersonalFinance,
    })),
  );

  console.log("isPersonalFinance", isPersonalFinance);
  console.log("role", role);

  return (
    <section className="mt-8 border border-soft bg-background rounded-4">
      <button
        onClick={toggleExpanded}
        className="p-4 w-full flex items-center justify-between"
      >
        Danger Zone
        {t("dangerZone")}
        <ChevronDown className={expanded ? "" : "-rotate-90"} />
      </button>

      {expanded && (
        <div className="border-t border-soft">
          {role === "Admin" ? (
            <Link
              href="/settings/business/delete"
              className="w-full text-left p-4 flex items-center gap-x-3"
            >
              <div className="flex flex-shrink-0 text-icon-error items-center justify-center size-12 rounded-3 bg-surface-error">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="18"
                  fill="none"
                  viewBox="0 0 16 18"
                  className="text-icon-error"
                >
                  <path
                    fill="currentColor"
                    d="M3 18q-.824 0-1.412-.587A1.93 1.93 0 0 1 1 16V3a.97.97 0 0 1-.712-.288A.97.97 0 0 1 0 2q0-.424.288-.712A.97.97 0 0 1 1 1h4q0-.424.287-.712A.97.97 0 0 1 6 0h4q.424 0 .713.288Q11 .575 11 1h4q.424 0 .713.288Q16 1.575 16 2q0 .424-.287.712A.97.97 0 0 1 15 3v13q0 .824-.588 1.413A1.93 1.93 0 0 1 13 18zm2-4h2V5H5zm4 0h2V5H9z"
                  ></path>
                </svg>
              </div>

              <div className="flex flex-col gap-y-1">
                <HeadingSm>
                  {isPersonalFinance
                    ? "Delete Your Profile"
                    : "Delete Business Profile"}
                </HeadingSm>
                <BodySm>
                  {isPersonalFinance
                    ? "This profile will be deleted & you will no longer be able to access it."
                    : "Your business profile will be deleted permanently."}
                </BodySm>
              </div>
            </Link>
          ) : (
            // Personal finance will never have role other than admin, So this code should never execute
            <LeaveBusinessAlertDialog />
          )}
        </div>
      )}
    </section>
  );
}

function LeaveBusinessAlertDialog() {
  const { role, name } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      name: state.business.name,
    })),
  );

  const { mutate, isSuccess, isPending } = useHandleStaffLeave();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className="w-full text-left p-4 flex items-center gap-x-3">
          <div className="flex flex-shrink-0 items-center justify-center size-12 rounded-3 bg-surface-error">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
              className="text-icon-error"
            >
              <path
                fill="currentColor"
                d="M16.588 16.189h1.555q.13 0 .218-.088a.3.3 0 0 0 .088-.219q0-.13-.088-.218a.3.3 0 0 0-.218-.088h-1.555l.544-.545a.29.29 0 0 0 .085-.213.29.29 0 0 0-.299-.298.29.29 0 0 0-.212.084l-1.02 1.02a.354.354 0 0 0 0 .517l1.02 1.02a.28.28 0 0 0 .213.082.3.3 0 0 0 .213-.087.3.3 0 0 0 .085-.214.29.29 0 0 0-.085-.212zm.33 3.576a3.8 3.8 0 0 1-1.515-.306 3.9 3.9 0 0 1-1.232-.83 3.9 3.9 0 0 1-.83-1.232 3.8 3.8 0 0 1-.306-1.514q0-.806.305-1.514.306-.71.83-1.233t1.232-.83A3.8 3.8 0 0 1 16.916 12q.806 0 1.514.306.71.306 1.233.83.525.524.83 1.232.306.708.306 1.514 0 .805-.305 1.514-.306.708-.83 1.233t-1.233.83a3.8 3.8 0 0 1-1.513.306"
              ></path>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M17.992 10.646v.773a5.21 5.21 0 0 0-1.593.115v-.171a.5.5 0 0 1-.13.04H16.2q-.537 0-.945-.18a2.7 2.7 0 0 1-.807-.577 2.6 2.6 0 0 1-.816.558q-.457.199-.976.199a2.54 2.54 0 0 1-1.831-.757 2.4 2.4 0 0 1-.787.558q-.447.199-.965.199-.578 0-1.046-.2a2.6 2.6 0 0 1-.826-.557q-.418.419-.826.587-.407.17-.926.17h-.09a.2.2 0 0 1-.109-.04v5.614h7.162q.06.838.381 1.593H5.25q-.657 0-1.125-.468a1.53 1.53 0 0 1-.468-1.125v-6.33A2.74 2.74 0 0 1 2.95 9.57q-.248-.657-.01-1.433l.837-2.708a1.76 1.76 0 0 1 .567-.856q.408-.339.946-.339h11.07q.537 0 .935.329.399.329.578.866l.836 2.708q.24.775-.01 1.413t-.707 1.095m-5.415-.836q.537 0 .816-.368.279-.369.219-.827l-.438-2.787h-1.553v2.947q0 .417.279.726a.88.88 0 0 0 .677.309m-3.584 0a.98.98 0 0 0 .747-.309q.288-.308.288-.726V5.828H8.475l-.438 2.787a1.01 1.01 0 0 0 .21.837.92.92 0 0 0 .746.358m-3.544 0a.88.88 0 0 0 .627-.259q.27-.258.329-.657l.438-3.066H5.29l-.797 2.668q-.12.397.13.856.249.458.826.458m10.751 0q.578 0 .836-.458.26-.457.12-.856l-.836-2.668h-1.513l.438 3.066q.06.399.328.657.27.26.627.259"
                clipRule="evenodd"
              ></path>
            </svg>
          </div>
          <div className="flex flex-col gap-y-1">
            <HeadingSm>Leave this Business</HeadingSm>
            <BodySm>
              If you proceed with this, you will no longer be able to access
              this business.
            </BodySm>
          </div>
        </button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title="Leave Business?"
        description={`Are you sure you want to leave ${name} from ${role} role? `}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>

          <ButtonWithLoader
            size="2"
            intent="danger"
            disabled={isSuccess}
            onClick={() => mutate()}
            disabledAndLoading={isPending}
          >
            Yes, Leave
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

export { DangerZoneSection };

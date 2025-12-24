import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

function MultiUserEntriesSection({
  userActions,
}: {
  userActions: {
    created_by_full_name: string;
    updated_by_full_name: string;
  };
}) {
  const { t } = useTranslation();
  const { created_by_full_name, updated_by_full_name } = userActions;

  const hideUpdatedBy =
    created_by_full_name === updated_by_full_name || !updated_by_full_name;
  const isPermissionViewStaff = useStaffPermissionCheck("view_staff");
  const { isPersonalFinance } = useBusinessStore(
    useShallow((state) => ({
      isPersonalFinance: state.business.isPersonalFinance,
    })),
  );

  if (!created_by_full_name && !updated_by_full_name) {
    return null;
  }

  if (!isPermissionViewStaff || isPersonalFinance) {
    return null;
  }

  return (
    <div className="space-y-1">
      <BodySm>
        {t("createdBy")}:{" "}
        <span className="font-medium">{created_by_full_name}</span>
      </BodySm>
      {!hideUpdatedBy && (
        <BodySm>
          {t("lastModifiedBy")}:{" "}
          <span className="font-medium">{updated_by_full_name}</span>
        </BodySm>
      )}
    </div>
  );
}
export { MultiUserEntriesSection };

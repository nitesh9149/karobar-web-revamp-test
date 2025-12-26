import { Trans } from "react-i18next";
import { BodySm } from "../ui/typography";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { useTranslation } from "@/lib/next-i18next";

function MultiUserEntriesSection({
  userActions,
}: {
  userActions: {
    created_by_full_name: string;
    updated_by_full_name: string;
  };
}) {
  const { t } = useTranslation();
  const hasViewStaffPermission = useStaffPermissionCheck("view_staff");
  const isPersonalFinance = useBusinessStore(
    useShallow((state) => state.business.isPersonalFinance),
  );

  const { created_by_full_name, updated_by_full_name } = userActions;

  const hasNoUserData = !created_by_full_name && !updated_by_full_name;
  const shouldHideSection =
    hasNoUserData || !hasViewStaffPermission || isPersonalFinance;

  if (shouldHideSection) {
    return null;
  }

  const bothDeletedStaff =
    created_by_full_name === "Deleted Staff" &&
    updated_by_full_name === "Deleted Staff";
  const showUpdatedBy =
    bothDeletedStaff ||
    (updated_by_full_name && created_by_full_name !== updated_by_full_name);

  return (
    <div className="space-y-1">
      <BodySm>
        <Trans
          i18nKey="createdBy"
          values={{ name: created_by_full_name }}
          components={{ bold: <span className="font-medium" /> }}
        />
      </BodySm>
      {showUpdatedBy && (
        <BodySm>
          <Trans
            i18nKey="lastModifiedBy"
            values={{ name: updated_by_full_name }}
            components={{ bold: <span className="font-medium" /> }}
          />
        </BodySm>
      )}
    </div>
  );
}
export { MultiUserEntriesSection };

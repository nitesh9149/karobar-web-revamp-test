import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

function MultiUserEntriesSection({
  createdBy,
  updatedBy,
}: {
  createdBy: string;
  updatedBy: string;
}) {
  const { t } = useTranslation();
  const hideUpdatedBy = createdBy === updatedBy || !updatedBy;
  const isPermissionViewStaff = useStaffPermissionCheck("view_staff");
  const { isPersonalFinance, business } = useBusinessStore(
    useShallow((state) => ({
      isPersonalFinance: state.business.isPersonalFinance,
      business: state.business,
    })),
  );

  if (!isPermissionViewStaff || isPersonalFinance || !business?.hasStaffs) {
    return null;
  }

  return (
    <div className="space-y-1">
      <BodySm>
        {t("createdBy")}: <span className="font-medium">{createdBy}</span>
      </BodySm>
      {!hideUpdatedBy && (
        <BodySm>
          {t("lastModifiedBy")}:{" "}
          <span className="font-medium">{updatedBy}</span>
        </BodySm>
      )}
    </div>
  );
}
export { MultiUserEntriesSection };

import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";

function MultiUserEntriesSection({
  createdBy,
  updatedBy,
}: {
  createdBy: string;
  updatedBy: string;
}) {
  const { t } = useTranslation();
  const hideUpdatedBy = createdBy === updatedBy || !updatedBy;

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

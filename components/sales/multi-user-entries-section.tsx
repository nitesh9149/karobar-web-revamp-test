import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";

function MultiUserEntriesSection({
  createdBy,
  lastModifiedBy,
}: {
  createdBy: string;
  lastModifiedBy: string;
}) {
  const { t } = useTranslation();
  const hideUpdatedBy = createdBy === lastModifiedBy || !lastModifiedBy;
  return (
    <div className="space-y-1">
      <BodySm>
        {t("createdBy")}: <span className="font-medium">{createdBy}</span>
      </BodySm>
      {!hideUpdatedBy && (
        <BodySm>
          {t("lastModifiedBy")}:{" "}
          <span className="font-medium">{lastModifiedBy}</span>
        </BodySm>
      )}
    </div>
  );
}
export { MultiUserEntriesSection };

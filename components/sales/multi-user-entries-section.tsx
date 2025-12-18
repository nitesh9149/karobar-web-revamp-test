import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";

function MultiUserEntriesSection({
  createdBy = "Ram Karki",
  lastModifiedBy = "Staff Name",
}: {
  createdBy: string;
  lastModifiedBy: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="space-y-1">
      <BodySm>
        {t("createdBy")}: <span className="font-medium">{createdBy}</span>
      </BodySm>
      <BodySm>
        {t("lastModifiedBy")}:{" "}
        <span className="font-medium">{lastModifiedBy}</span>
      </BodySm>
    </div>
  );
}
export { MultiUserEntriesSection };

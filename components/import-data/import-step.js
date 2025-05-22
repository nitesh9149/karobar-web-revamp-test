import { cn } from "@/utils";
import { HeadingSm, BodySm } from "../ui/typography";
import { useTranslation } from "@/lib/next-i18next";

function ImportStep({ className, title, description, children }) {
  const { t } = useTranslation();
  return (
    <li className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <HeadingSm as="h3">{t(title)}</HeadingSm>
        <BodySm>{t(description)}</BodySm>
      </div>
      {children}
    </li>
  );
}

export { ImportStep };

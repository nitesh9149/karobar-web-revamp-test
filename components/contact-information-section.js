import { HeadingSm } from "./ui/typography";
import { useTranslation } from "@/lib/next-i18next";

function ContactInformationSection({ contacts }) {
  const { t } = useTranslation();
  return (
    <div className="p-6 bg-secondary border border-soft rounded-5">
      <HeadingSm className="pb-5">{t("contactInformation")}</HeadingSm>
      <ul>
        {contacts?.map(({ value, type }) => (
          <li
            key={value}
            className="flex items-center gap-4 pb-5 w-fit last:pb-0"
          >
            <span className="material-symbols-outlined outline-icon outline-icon text-primary">
              {type}
            </span>
            <a
              href={type === "call" ? `tel:${value}` : `mailto:${value}`}
              className="hover:underline"
            >
              {value}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { ContactInformationSection };

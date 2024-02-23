import { HeadingSm } from "./ui/typography";

function ContactInformationSection() {
  const contactLinks = [
    { info: "+977 9761812176", icon: "call" },
    { info: "+977 9828134832", icon: "call" },
    { info: "contact@karobarapp.com", icon: "mail" },
  ];
  return (
    <div className="p-6 bg-secondary border border-soft rounded-5">
      <HeadingSm className="pb-5">Contact Information</HeadingSm>
      <ul>
        {contactLinks.map(({ info, icon }) => (
          <li
            key={info}
            className="flex items-center gap-4 pb-5 w-fit last:pb-0"
          >
            <span className="material-symbols-outlined outline-icon outline-icon text-primary">
              {icon}
            </span>
            <a
              href={icon === "call" ? `tel:${info}` : `mailto:${info}`}
              className="hover:underline"
            >
              {info}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
export { ContactInformationSection };

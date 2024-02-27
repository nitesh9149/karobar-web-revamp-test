import { cn } from "@/lib/utils";
import { BodyMd, BodySm } from "../ui/typography";

const SocialCard = ({ className, children }) => {
  <div
    className={cn(
      "w-full h-[500px] p-4 flex gap-3 self-stretch bg-background rounded-4 border border-soft",
      className
    )}
  >
    {children}
  </div>;
};

const SocialCardIcon = ({ icon: Icon, className }) => {
  <span
    className={cn(
      "size-[30px] self-center flex items-center justify-center",
      className
    )}
    aria-hidden
  >
    <Icon />
  </span>;
};

const SocialCardBody = ({ className, children }) => {
  <div
    className={cn(
      "flex flex-col justify-center items-start gap-1 self-stretch",
      className
    )}
  >
    {children}
  </div>;
};

const SocialCardTitle = ({ className, children }) => {
  <BodyMd weight="500" className={cn("text-left", className)}>
    {children}
  </BodyMd>;
};

const SocialCardDescription = ({ className, account }) => {
  <BodySm className={cn("text-12 font-medium", className)}>
    {account ? account : "Not Connected"}
  </BodySm>;
};

export {
  SocialCard,
  SocialCardBody,
  SocialCardIcon,
  SocialCardTitle,
  SocialCardDescription,
};

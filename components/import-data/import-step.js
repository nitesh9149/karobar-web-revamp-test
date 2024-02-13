import { cn } from "@/lib/utils";
import { HeadingSm, BodySm } from "../ui/typography";

function ImportStep({ className, title, description, children }) {
  return (
    <li className={cn("space-y-4", className)}>
      <div className="space-y-2">
        <HeadingSm as="h3">{title}</HeadingSm>
        <BodySm>{description}</BodySm>
      </div>
      {children}
    </li>
  );
}

export { ImportStep };

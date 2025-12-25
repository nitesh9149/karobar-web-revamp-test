import { cn } from "@/utils";
import { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

interface TypographyProps<T extends ElementType = "h2"> {
  as?: T;
  className?: string;
  children?: ReactNode;
}

type TypographyComponent = <T extends ElementType = "h2">(
  props: TypographyProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof TypographyProps<T>>,
) => JSX.Element;

function Heading2Xl({ as: Tag = "h2", className, ...props }: TypographyProps) {
  return (
    <Tag
      className={cn("text-32 font-bold text-default", className)}
      {...props}
    />
  );
}

function HeadingLg({ as: Tag = "h2", className, ...props }: TypographyProps) {
  return (
    <Tag
      className={cn("text-20 font-semibold text-default", className)}
      {...props}
    />
  );
}

function HeadingXl({ as: Tag = "h2", className, ...props }: TypographyProps) {
  return (
    <Tag
      className={cn("text-24 font-bold text-default", className)}
      {...props}
    />
  );
}

function HeadingMd({ as: Tag = "h2", className, ...props }: TypographyProps) {
  return (
    <Tag
      className={cn("text-18 font-semibold text-default", className)}
      {...props}
    />
  );
}

function HeadingSm({ as: Tag = "h2", className, ...props }: TypographyProps) {
  return (
    <Tag
      className={cn("text-16 font-semibold text-default", className)}
      {...props}
    />
  );
}

function BodyLg({
  as: Tag = "h3",
  className,
  ...props
}: TypographyProps<"h3">) {
  return (
    <Tag
      className={cn("font-bold text-18 text-default", className)}
      {...props}
    />
  );
}

function BodyMd({
  as: Tag = "h3",
  className,
  ...props
}: TypographyProps<"h3">) {
  return (
    <Tag
      className={cn("text-16 text-default font-normal", className)}
      {...props}
    />
  );
}

function BodySm({ as: Tag = "p", className, ...props }: TypographyProps<"p">) {
  return (
    <Tag
      className={cn("text-14 font-normal text-default-secondary", className)}
      {...props}
    />
  );
}

function BodyXs({ as: Tag = "p", className, ...props }: TypographyProps<"p">) {
  return (
    <Tag
      className={cn("text-12 font-normal text-default-secondary", className)}
      {...props}
    />
  );
}

export {
  HeadingLg,
  Heading2Xl,
  HeadingXl,
  HeadingMd,
  HeadingSm,
  BodySm,
  BodyMd,
  BodyLg,
  BodyXs,
};

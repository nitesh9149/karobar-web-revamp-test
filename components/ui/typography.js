import { cn } from "@/utils";

function Heading2xl({ size = "2xl", as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-32 font-bold text-default", className)}
      {...props}
    />
  );
}

function HeadingLg({ as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-20 font-semibold text-default", className)}
      {...props}
    />
  );
}
function Heading2Xl({ as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-32 font-bold text-default", className)}
      {...props}
    />
  );
}
function HeadingXl({ as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-24 font-bold text-default", className)}
      {...props}
    />
  );
}
function HeadingMd({ as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-18 font-semibold text-default", className)}
      {...props}
    />
  );
}

function HeadingSm({ as: Tag = "h2", className, ...props }) {
  return (
    <Tag
      className={cn("text-16 font-semibold text-default", className)}
      {...props}
    />
  );
}

function BodyLg({ weight = "500", as: Tag = "h3", className, ...props }) {
  const weightClassName = {
    400: "font-normal",
    500: "font-medium",
    600: "font-semibold",
    700: "font-bold",
  };

  if (!Object.keys(weightClassName).includes(weight))
    throw new Error("Specified weight is not available as an option");

  return (
    <Tag
      className={cn("text-18 text-default", weightClassName[weight], className)}
      {...props}
    />
  );
}

function BodyMd({ weight = "400", as: Tag = "h3", className, ...props }) {
  // We have already exposed className, so there is no need of defining a weight prop
  // Please refactor the code where you have used weight

  // const weightClassName = {
  //   400: "font-normal",
  //   500: "font-medium",
  //   600: "font-semibold",
  //   700: "font-bold",
  // };

  // if (!Object.keys(weightClassName).includes(weight))
  //   throw new Error("Specified weight is not available as an option");

  return (
    <Tag
      className={cn(
        "text-16 text-default",
        // weightClassName[weight]
        className
      )}
      {...props}
    />
  );
}

function BodySm({ as: Tag = "p", className, ...props }) {
  return (
    <Tag
      className={cn("text-14 font-normal text-default-secondary", className)}
      {...props}
    />
  );
}
function BodyXs({ as: Tag = "p", className, ...props }) {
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
  Heading2xl,
};

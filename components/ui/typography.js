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

function BodyLg({ weight, as: Tag = "h3", className, ...props }) {
  if (process.env.NODE_ENV === "development" && weight) {
    throw new Error("weight prop is not supported. Please use className");
  }

  return (
    <Tag
      className={cn("font-bold text-18 text-default", className)}
      {...props}
    />
  );
}

function BodyMd({ weight, as: Tag = "h3", className, ...props }) {
  if (process.env.NODE_ENV === "development" && weight) {
    throw new Error("weight prop is not supported. Please use className");
  }

  return (
    <Tag
      className={cn("text-16 text-default font-normal", className)}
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

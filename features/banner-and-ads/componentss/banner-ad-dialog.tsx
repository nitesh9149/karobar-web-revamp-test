import { Dialog } from "@radix-ui/react-dialog";
import {
  DialogContentBasic,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { ButtonLink } from "@/components/ui/button";
import { useRef } from "react";
import VisuallyHidden from "@/components/ui/visually-hidden";
import Image from "next/image";

export const BannerAdDialog = ({
  children,
  bannersForPage,
  open,
  onOpenChange,
}: {
  children?: React.ReactNode;
  bannersForPage: any[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) => {
  const dialogContent = bannersForPage[0];
  const buttonRef = useRef<HTMLAnchorElement>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContentBasic
        hideCross={true}
        className="flex flex-col justify-center items-center gap-6 text-center w-[400px]"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          buttonRef.current?.focus();
        }}
      >
        <VisuallyHidden>
          <DialogTitle>Banner Dialog</DialogTitle>
        </VisuallyHidden>
        <Image
          alt={dialogContent?.title}
          src={dialogContent?.image}
          width={400}
          height={300}
        />
        <div className="space-y-2">
          <HeadingLg>{dialogContent?.title}</HeadingLg>
          <BodySm>{dialogContent?.dialog_content}</BodySm>
        </div>
        {dialogContent?.button_text && (
          <ButtonLink
            ref={buttonRef}
            href={dialogContent?.page_route}
            className="w-full"
          >
            {dialogContent?.button_text}
          </ButtonLink>
        )}
      </DialogContentBasic>
    </Dialog>
  );
};

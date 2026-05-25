import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/next-i18next";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { IFrameWithFallback } from "@/components/iframe";

function getYoutubeEmbedUrl(input: string): string {
  if (!input) return "";
  const value = input.trim();

  if (/^[A-Za-z0-9_-]{11}$/.test(value)) {
    return `https://www.youtube.com/embed/${value}`;
  }

  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`,
    );
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      const parts = url.pathname.split("/").filter(Boolean);
      if (
        parts[0] === "embed" ||
        parts[0] === "shorts" ||
        parts[0] === "live"
      ) {
        if (parts[1]) return `https://www.youtube.com/embed/${parts[1]}`;
      }
    }
  } catch {
    // fall through
  }

  return `https://www.youtube.com/embed/${value}`;
}

function WatchVideoBannerDialog({
  linkEmbed,
  title,
  children,
  open,
  onOpenChange,
}: {
  linkEmbed: string;
  title?: string;
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const link = getYoutubeEmbedUrl(linkEmbed);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContentBasic
        hideCross={true}
        title={" "}
        className="max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0"
      >
        <DialogClose>
          <div className="flex gap-x-3 items-center justify-end absolute top-8 right-6 bg-secondary w-fit p-1.5 rounded-4">
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
              className="text-icon-icon"
            >
              <g>
                <mask
                  id="mask0_8590_9071"
                  style={{ maskType: "alpha" }}
                  width="16"
                  height="16"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                </mask>
                <g mask="url(#mask0_8590_9071)">
                  <path
                    fill="currentColor"
                    d="M8 8.933L4.733 12.2a.632.632 0 01-.466.183.632.632 0 01-.467-.183.632.632 0 01-.183-.467c0-.189.06-.344.183-.466L7.067 8 3.8 4.733a.632.632 0 01-.183-.466c0-.19.06-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.466.183L8 7.067 11.267 3.8a.632.632 0 01.466-.183c.19 0 .345.06.467.183a.632.632 0 01.183.467.632.632 0 01-.183.466L8.933 8l3.267 3.267a.632.632 0 01.183.466.632.632 0 01-.183.467.632.632 0 01-.467.183.632.632 0 01-.466-.183L8 8.933z"
                  ></path>
                </g>
              </g>
            </svg>

            <VisuallyHidden>Close</VisuallyHidden>
          </div>
        </DialogClose>
        <IFrameWithFallback linkEmbed={link} title={title} />
      </DialogContentBasic>
    </Dialog>
  );
}
export { WatchVideoBannerDialog };

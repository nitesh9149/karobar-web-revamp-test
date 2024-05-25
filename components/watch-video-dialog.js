import { cn } from "@/utils";
import { PlayIcon } from "./icons";
import { IFrameWithFallback } from "./iframe";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogContentBase,
  DialogTrigger,
} from "@/components/ui/dialog";

function WatchVideoDialog({ linkEmbed, title, videoLabel, className }) {
  let link = "https://www.youtube.com/embed/" + linkEmbed;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          iconStart={PlayIcon}
          className={cn("!px-0 !py-0", className)}
          intent="link"
        >
          {videoLabel}
        </Button>
      </DialogTrigger>
      <DialogContentBase className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
        <IFrameWithFallback linkEmbed={link} title={title} />
      </DialogContentBase>
    </Dialog>
  );
}
export { WatchVideoDialog };

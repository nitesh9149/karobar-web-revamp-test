import { BrowseParties } from "@/components/parties/browser-parties";

export default function PartiesLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseParties />
      </div>
      <div className="overflow-y-auto scrollbar-medium min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}

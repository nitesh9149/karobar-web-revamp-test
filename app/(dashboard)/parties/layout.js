import { BrowseParties } from "@/components/parties/browser-parties";

export default function PartiesLayout({ children }) {
  return (
    <div className="h-full grid grid-cols-[420px_1fr]">
      <BrowseParties />
      {children}
    </div>
  );
}

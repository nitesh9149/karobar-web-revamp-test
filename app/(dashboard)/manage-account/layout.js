import { BrowseAccounts } from "@/components/dashboard/manage-account/browse-accounts";

export default function ManageAccountLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseAccounts />
      </div>
      <div className="overflow-y-auto scrollbar-medium min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}

import { cn } from "@/utils";

function LoadingIndicator({ loading = false }) {
  return (
    <div className={cn("fixed bottom-4 right-8 hidden", loading && "block")}>
      <span className="material-symbols-outlined animate-spin text-primary !font-medium">
        progress_activity
      </span>
    </div>
  );
}
export { LoadingIndicator };

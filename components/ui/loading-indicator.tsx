import { cn } from "@/utils";

function LoadingIndicator({ loading = false }: { loading: boolean }) {
  return (
    <div className={cn("fixed bottom-4 right-8 hidden", loading && "block")}>
      <span className="material-symbols-outlined animate-spin text-primary !font-medium">
        progress_activity
      </span>
    </div>
  );
}

export { LoadingIndicator };

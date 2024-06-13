import { ServerError } from "@/components/server-error";

export default function ServerErrorPage() {
  return (
    <div className="h-full flex items-center justify-center">
      <ServerError />
    </div>
  );
}

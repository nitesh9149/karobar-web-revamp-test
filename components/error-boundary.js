import { useRouter } from "next/router";
import { NotFound } from "./not-found";
import { ErrorBoundary as EBD } from "react-error-boundary";
import { ServerError } from "./server-error";

function ErrorBoundary(props) {
  const router = useRouter();
  return (
    <EBD
      resetKeys={router.asPath}
      fallbackRender={({ error }) => {
        return (
          <div className="h-full flex items-center justify-center">
            {error?.response?.status === 404 ? <NotFound /> : <ServerError />}
          </div>
        );
      }}
      {...props}
    />
  );
}

export { ErrorBoundary };

import { useRouter } from "next/router";
import { NotFound } from "./not-found";
import { ServerError } from "./server-error";
import { UnderMaintenance } from "./under-maintenance";
import { ErrorBoundary as EBD } from "react-error-boundary";

function ErrorBoundary(props) {
  const router = useRouter();
  return (
    <EBD
      resetKeys={[router.asPath]}
      fallbackRender={({ error }) => {
        const status = error?.response?.status;

        if (status === 404) return <NotFound />;
        // Any 5xx coming back from the API means the backend is down or being
        // deployed, so show the maintenance screen instead of a generic error.
        if (status >= 500) return <UnderMaintenance />;

        return <ServerError />;
      }}
      {...props}
    />
  );
}

export { ErrorBoundary };

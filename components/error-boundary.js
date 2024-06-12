import { useRouter } from "next/router";
import { NotFound } from "./not-found";
import { ErrorBoundary as EBD } from "react-error-boundary";

function ErrorBoundary(props) {
  const router = useRouter();
  return (
    <EBD
      resetKeys={router.asPath}
      fallbackRender={({ error }) => {
        return error?.response?.status === 404 ? (
          <NotFound />
        ) : (
          <div>
            <p>Something went wrong</p>
          </div>
        );
      }}
      {...props}
    />
  );
}

export { ErrorBoundary };

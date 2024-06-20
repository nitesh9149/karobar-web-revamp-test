import { useRouter } from "next/router";
import { NotFound } from "./not-found";
import { ErrorBoundary as EBD } from "react-error-boundary";
import { ServerError } from "./server-error";
import { useBusiness } from "@/context/business";

function ErrorBoundary(props) {
  const router = useRouter();
  const { business } = useBusiness();
  return (
    <EBD
      resetKeys={[router.asPath, business.business.idx]}
      fallbackRender={({ error }) => {
        return error?.response?.status === 404 ? <NotFound /> : <ServerError />;
      }}
      {...props}
    />
  );
}

export { ErrorBoundary };

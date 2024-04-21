import { DashboardLayout } from "@/layouts/dashboard";
import "../styles/globals.css";
import "../styles/icons.css";
import { GlobalProviders } from "@/context/global";

export default function MyApp({ Component, pageProps }) {
  const getLayout = Component.getLayout ?? ((page) => page);
  return (
    <GlobalProviders>
      <DashboardLayout>
        {getLayout(<Component {...pageProps} />)}
      </DashboardLayout>
    </GlobalProviders>
  );
}

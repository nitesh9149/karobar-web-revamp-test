import { AuthProvider } from "@/context/auth";
import { BusinessProvider } from "@/context/business";
import { getServerSession } from "@/lib/session";
import { getBusinessList } from "@/services/business";

export default async function AuthenticatedLayout({ children }) {
  const sessionPromise = getServerSession();
  const businessesPromise = getBusinessList();

  const [session, businesses] = await Promise.all([
    sessionPromise,
    businessesPromise,
  ]);

  return (
    <AuthProvider session={session}>
      <BusinessProvider businesses={businesses}>{children}</BusinessProvider>
    </AuthProvider>
  );
}

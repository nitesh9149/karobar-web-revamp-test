import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { SIDEBAR_KEY } from "@/data/constants";
import { cn, parseBoolean } from "@/utils";
import { collectAllHrefs, getSettingLinks } from "../settings/sidebar";
import { useRouter } from "next/router";
import { ProtectedLayout } from "../protected";
import { ErrorBoundary } from "@/components/error-boundary";
import { useBusinessStore } from "@/stores/business";
import { getUser } from "@/features/user/services";
import { getOS } from "@/hooks/use-os";
import { useInvitationDetail } from "@/features/staffs/queries-mutations";
import { AcceptRejectStaffInvitationDialog } from "@/features/staffs/components/accept-reject-staff-invitation-dialog";
import { toast } from "@/hooks/use-toast";

function DashboardLayout({ children, className }) {
  return (
    // Outer boundary: the header and sidebar run their own queries, so a 5xx
    // there would otherwise unmount the whole tree and leave a blank page.
    <ErrorBoundary>
      <HeaderAndSidebar className={className}>{children}</HeaderAndSidebar>
    </ErrorBoundary>
  );
}

function HeaderAndSidebar({ children, className }) {
  const router = useRouter();
  const containerRef = useRef();
  const { data, error } = useInvitationDetail();
  const business = useBusinessStore((state) => state.business);

  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const settingHrefs = collectAllHrefs(getSettingLinks(business.profileType));
    if (settingHrefs.includes(router.asPath)) return false;
    return parseBoolean(localStorage.getItem(SIDEBAR_KEY)) ?? true;
  });

  /*
  this state updater function should be memoized
  otherwise, the keypress event will  be added
  and removed, every time component re-renders
  */
  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, isSidebarOpen);
  }, [isSidebarOpen]);

  // The same container is being used for multiple pages, So the scroll position is restored across routes
  // In order to fix that we are explicitly scrolling it to the top whenever the path get's changed
  useLayoutEffect(() => {
    containerRef.current.scrollTo({ top: 0, left: 0 });
  }, [router.pathname]);

  useEffect(() => {
    getUser({ device_type: "Web", device_os: getOS() });
  }, []);

  useEffect(() => {
    if (error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
      const { invitationCode, code, ...rest } = router.query;
      router.replace({ pathname: router.pathname, query: rest }, undefined, {
        shallow: true,
      });
    }
  }, [error, router]);

  return (
    <Fragment>
      {data && (
        <AcceptRejectStaffInvitationDialog
          role={data.role}
          logo={data.logo}
          sentBy={data.sent_by}
          businessName={data.business_name}
        />
      )}

      <div className="flex h-full">
        <Sidebar
          isOpen={isSidebarOpen}
          closeSidebar={closeSidebar}
          handleToggleSidebar={handleToggleSidebar}
        />
        <div className="min-h-0 min-w-0 flex flex-col h-full flex-grow">
          <Header
            isOpen={isSidebarOpen}
            handleToggleSidebar={handleToggleSidebar}
          />

          <main
            ref={containerRef}
            className={cn(
              "min-w-0 min-h-0 scrollbar-thin flex-grow  overflow-y-auto",
              className,
            )}
          >
            <ErrorBoundary>
              {/* Just render everything from scratch. If business Id get's changed */}
              <Fragment key={business.idx}>{children}</Fragment>
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </Fragment>
  );
}

function DashboardLayoutWrapper(component) {
  component.getLayout = (page) => {
    return (
      <ProtectedLayout>
        <DashboardLayout>{page}</DashboardLayout>
      </ProtectedLayout>
    );
  };
}

function InvoiceLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout className="bg-secondary">{page}</DashboardLayout>
    </ProtectedLayout>
  );
}

export { DashboardLayout, DashboardLayoutWrapper, InvoiceLayoutWrapper };

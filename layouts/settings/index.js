import { DashboardLayout } from "../dashboard";
import { ProtectedLayout } from "../protected";
import { Sidebar } from "./sidebar";

function SettingsLayout({ children }) {
  return (
    <div className="h-full flex bg-surface">
      <Sidebar />
      <div className="min-h-0 min-w-0 bg-secondary scrollbar-thin overflow-y-auto flex-1">
        {children}
      </div>
    </div>
  );
}

function SettingsLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <SettingsLayout>{page}</SettingsLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { SettingsLayoutWrapper };

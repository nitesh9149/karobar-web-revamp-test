const SIDEBAR_WIDTH = 236;

export default function SettingsLayout({ children }) {
  return (
    <div className="flex bg-surface">
      <aside className="bg-background" style={{ width: SIDEBAR_WIDTH }}>
        This is the aside
      </aside>
      <div className="h-full overflow-y-auto flex-1">{children}</div>
    </div>
  );
}

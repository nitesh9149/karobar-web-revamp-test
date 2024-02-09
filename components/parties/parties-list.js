export function PartiesList({ children }) {
  return (
    <ul className="mr-1 min-h-0 overflow-y-scroll scrollbar-medium flex-1">
      {children}
    </ul>
  );
}

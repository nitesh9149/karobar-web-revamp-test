export function PartiesList({ children }) {
  return (
    <ul className="mr-1 h-[calc(100dvh-4rem-204px)] overflow-y-scroll scrollbar-medium  flex-grow">
      {children}
    </ul>
  );
}

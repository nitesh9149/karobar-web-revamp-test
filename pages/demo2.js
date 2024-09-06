import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useEffect, useState } from "react";

export default function Demo2() {
  const [items, setItems] = useState(() => {
    return [...Array(9).keys()].map(() => Date.now() + Math.random());
  });

  let id = useEffect(() => {
    setInterval(() => {
      const newItems = [...Array(9).keys()].map(
        () => Date.now() + Math.random()
      );
      setItems((prev) => [...newItems, ...prev]);
    }, 2500);

    return () => clearInterval(id);
  }, []);

  return (
    <Page>
      <ul
        style={{ overflowAnchor: "auto" }}
        className="max-h-96 overflow-y-auto space-y-4"
      >
        {items.map((id) => (
          <li className="p-4 bg-secondary rounded-4 " key={id}>
            Item -- {id}
          </li>
        ))}
      </ul>
      Page{" "}
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);

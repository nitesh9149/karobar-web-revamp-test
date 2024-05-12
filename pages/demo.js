import { Page } from "@/components/ui/page";
import { useInView } from "react-intersection-observer";

export default function DemoPage() {
  const [ref, inView] = useInView();
  console.log({ inView });
  return (
    <Page className="h-screen overflow-y-auto">
      <div className="h-screen bg-fill-orange"></div>
      <div ref={ref}>{inView}</div>
    </Page>
  );
}

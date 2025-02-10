import type { LottieComponentProps } from "lottie-react";
import dynamic from "next/dynamic";

const L = dynamic(() => import("lottie-react"), { ssr: false });

function Lottie(props: LottieComponentProps) {
  return <L {...props} />;
}

export default Lottie;

import { OnboardingFlow } from "@/components/login/onboarding-flow";

export const metadata = {
  title: "Login",
};

export default function AuthIndexPage() {
  return (
    <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
      <OnboardingFlow />
    </div>
  );
}

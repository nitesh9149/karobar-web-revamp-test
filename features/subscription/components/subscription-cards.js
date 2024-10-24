
import { ExtendPlanCard } from "./extend-plan-card";
import { IncreaseLimitCard } from "./increase-limit-card";

function SubscriptionCards() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <ExtendPlanCard />
      {/* <IncreaseLimitCard /> */}
    </div>
  );
}

export { SubscriptionCards };

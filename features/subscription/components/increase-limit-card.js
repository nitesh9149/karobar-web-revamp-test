import { Card, CardBody } from "@/components/ui/card";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SubscriptionDialog } from "./extend-plan-card";
import { useState } from "react";
import { DecimalPlacesSection } from "@/components/settings/inventory/manage-inventory-section";
import { usePackageDetail, usePackages } from "../queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useUserStore } from "@/stores/user";

function IncreaseLimitCard() {
  return (
    <Card className="p-6">
      <CardBody className="gap-4 justify-between h-full">
        <div className="grid grid-cols-2 w-full">
          <div className="flex flex-col">
            <HeadingLg>1\4</HeadingLg>
            <BodySm>User Available</BodySm>
          </div>
          <div className="flex flex-col">
            <HeadingLg>1\4</HeadingLg>
            <BodySm>User Available</BodySm>
          </div>
        </div>
        <IncreaseLimitDialog>
          <Button intent="plain" className="p-0">
            Increase Limit
          </Button>
        </IncreaseLimitDialog>
      </CardBody>
    </Card>
  );
}

function IncreaseLimitDialog({ children }) {
  const [openSubscriptionDialog, setOpenSubscriptionDialog] = useState(false);
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="Increse Limit"
        className="max-w-[500px]"
        hidden={openSubscriptionDialog}
      >
        <IncreaseLimitDialogContent
          openSubscriptionDialog={openSubscriptionDialog}
          setOpenSubscriptionDialog={setOpenSubscriptionDialog}
        />
      </DialogContentBordered>
    </Dialog>
  );
}
function IncreaseLimitDialogContent({
  openSubscriptionDialog,
  setOpenSubscriptionDialog,
}) {
  const [userNumber, setUserNumber] = useState(1);
  const [businessNumber, setBusinessNumber] = useState(1);
  const currencyFormatter = useCurrencyPositionFormatter();
  const user = useUserStore((state) => state.user);
  const proPackageIdx = user?.package;
  const { data: proPlan } = usePackageDetail(proPackageIdx);
  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex justify-between items-center p-4 bg-gradient-to-b from-[#26A579] to-[#129165] rounded-5">
        <div className="flex gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="44"
            height="44"
            fill="none"
            viewBox="0 0 44 44"
          >
            <path
              fill="#fff"
              d="M41.9 7.06l-2.244 22.455H4.345L2.102 7.86c-.052-.73.86-1.1 1.332-.542L13.97 18.764 21.352 6.63a.756.756 0 011.293 0l7.382 12.134 10.54-12.246c.473-.558 1.384-.189 1.332.542z"
            ></path>
            <path
              fill="#fff"
              d="M41.47 7.06c-.074.747-.151 1.49-.224 2.238-.18 1.792-.357 3.584-.537 5.371-.215 2.157-.43 4.319-.65 6.476-.184 1.865-.373 3.734-.558 5.599-.06.619-.124 1.237-.185 1.852-.03.292-.081.588-.086.88 0 .013-.004.026-.004.04l.43-.43H5.788c-.46 0-.924-.026-1.38 0h-.06l.43.43c-.06-.564-.116-1.13-.176-1.694-.146-1.4-.292-2.801-.434-4.202-.185-1.8-.374-3.6-.559-5.401-.184-1.766-.365-3.528-.55-5.294l-.4-3.872-.102-.996a2.536 2.536 0 01-.022-.19c-.017-.262.142-.403.365-.39a.299.299 0 01.164.068c.03.022.051.052.077.082a.659.659 0 01.052.056c.086.09.167.18.253.275.34.37.679.735 1.014 1.104 1.113 1.208 2.226 2.42 3.339 3.627 1.212 1.315 2.419 2.63 3.63 3.944.714.774 1.427 1.551 2.14 2.325l.104.116c.193.206.537.142.674-.086.864-1.418 1.728-2.836 2.591-4.258 1.337-2.2 2.677-4.396 4.014-6.596.257-.421.49-.877.777-1.28.194-.271.451-.168.615.103l.404.661c1.267 2.084 2.535 4.168 3.802 6.248 1.023 1.676 2.041 3.356 3.064 5.032.017.025.034.055.052.081.133.224.49.301.674.086.387-.451.774-.898 1.16-1.349.916-1.061 1.827-2.123 2.742-3.184l3.21-3.73 2.573-2.99c.232-.271.465-.542.7-.812.048-.056.095-.112.147-.168l.077-.086a.272.272 0 01.172-.073.345.345 0 01.19.039c.12.068.167.18.158.348-.021.554.838.554.86 0 .038-1.1-1.345-1.65-2.076-.834-.15.168-.292.34-.434.507-.778.903-1.551 1.805-2.329 2.707l-3.261 3.79c-.997 1.156-1.99 2.312-2.986 3.468-.336.39-.675.782-1.01 1.173-.16.184-.344.365-.486.563l-.021.025c.223.03.451.056.674.086l-.786-1.293-1.87-3.068c-.738-1.212-1.473-2.423-2.212-3.635-.606-.997-1.212-1.994-1.822-2.99-.176-.293-.357-.585-.533-.877-.128-.215-.245-.43-.447-.585-.597-.468-1.4-.24-1.778.374-.12.193-.237.391-.357.589-.541.885-1.079 1.774-1.62 2.66-.726 1.198-1.457 2.393-2.183 3.592l-2.02 3.321-1.117 1.84-.051.085c.223-.03.451-.056.675-.086-.525-.567-1.049-1.138-1.573-1.706-1.165-1.263-2.329-2.53-3.493-3.794l-3.58-3.888-1.869-2.029c-.245-.266-.584-.442-.954-.416-.64.043-1.173.58-1.134 1.237.008.16.034.322.051.481l.336 3.219c.167 1.675.343 3.364.515 5.053.194 1.856.383 3.712.576 5.564l.49 4.723.258 2.488.012.111c.026.232.177.43.43.43h33.868c.46 0 .92.008 1.38 0h.06c.249 0 .408-.198.43-.43.072-.747.15-1.49.223-2.239.18-1.791.356-3.583.537-5.37.215-2.158.43-4.319.649-6.476.184-1.865.373-3.734.558-5.599.06-.619.125-1.237.185-1.852.03-.292.077-.588.086-.88 0-.013.004-.026.004-.04.022-.231-.215-.429-.43-.429-.244 0-.4.198-.425.43zM4.343 32.433h35.312V36.6c0 .636-.516 1.151-1.152 1.151H5.496a1.152 1.152 0 01-1.152-1.151v-4.168z"
            ></path>
            <path
              fill="#fff"
              d="M4.344 32.863h33.868c.46 0 .924.026 1.38 0h.06l-.43-.43c0 1.388.03 2.78 0 4.168a.73.73 0 01-.73.722H7.146c-.546 0-1.096.013-1.641 0a.727.727 0 01-.727-.722c-.004-.228 0-.455 0-.683v-3.485c0-.554-.859-.554-.859 0v3.58c0 .253-.017.51.013.764.103.868.838 1.405 1.676 1.405H37c.502 0 1.01.013 1.512 0a1.604 1.604 0 001.577-1.49c.017-.241.004-.486.004-.723v-3.532a.437.437 0 00-.43-.43H5.798c-.46 0-.92-.008-1.38 0h-.06c-.567-.004-.567.856-.013.856z"
            ></path>
          </svg>
          <div>
            <HeadingSm className="text-primary-on-bg-fill">
              Karobar Pro
            </HeadingSm>
            <BodySm className="text-primary-on-bg-fill opacity-80 flex items-center gap-1.5">
              2 Users{" "}
              <span className="block w-1 h-1 rounded-full bg-[var(--white)] opacity-50"></span>{" "}
              1 Business
            </BodySm>
          </div>
        </div>
        <HeadingLg className="text-primary-on-bg-fill">
          {currencyFormatter(proPlan.price)}
        </HeadingLg>
      </div>
      <div className="flex flex-col gap-3">
        <BodyMd>How many extra users do you need?</BodyMd>
        <DecimalPlacesSection value={userNumber} onChange={setUserNumber} />
      </div>
      <div className="flex flex-col gap-3">
        <BodyMd>How many extra businesses do you need?</BodyMd>
        <DecimalPlacesSection
          value={businessNumber}
          onChange={setBusinessNumber}
        />
      </div>
      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">Cancel</Button>
        </DialogClose>
        <SubscriptionDialog
          openSubscriptionDialog={openSubscriptionDialog}
          setOpenSubscriptionDialog={setOpenSubscriptionDialog}
          fromIncreaseLimit={true}
          proPlan={proPlan}
        >
          <Button intent="primary">Continue</Button>
        </SubscriptionDialog>
      </DialogFooterBordered>
    </div>
  );
}
export { IncreaseLimitCard };

import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { sleep } from "@/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { Fragment, useState } from "react";

async function fetchRandomNoBetween1to10() {
  console.log("executing fetchRandomNoBetween1to10");
  await sleep(2000);
  return Math.floor(Math.random() * 10) + 1;
}

function useRandom(options) {
  return useQuery({
    queryKey: ["random"],
    queryFn: fetchRandomNoBetween1to10,
    refetchOnMount: false,
    ...options,
  });
}

export default function IndexPage() {
  const queryClient = useQueryClient();
  const [show, setShow] = useState(false);

  return (
    <Fragment>
      <div className="flex gap-2">
        <Button
          onClick={() => {
            queryClient.invalidateQueries({ queryKey: ["random"] });
          }}
        >
          Invalidate Random
        </Button>
        <Button onClick={() => setShow(!show)}>Toggle Show</Button>
      </div>
      {!show ? <Random>Random 1.</Random> : <Random>Random 2.</Random>}
    </Fragment>
  );
}

function Random({ children }) {
  const { data: random, isPending } = useRandom();
  return (
    <Page>
      {isPending ? (
        "Loading..."
      ) : (
        <Fragment>
          <p>{children}</p>
          <p>{random}</p>
        </Fragment>
      )}
    </Page>
  );
}

DashboardLayoutWrapper(IndexPage);

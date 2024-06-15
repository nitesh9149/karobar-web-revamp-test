import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogContentBasic } from "@/components/ui/dialog";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { sleep } from "@/utils";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

async function simulateMutation(values) {
  await sleep(2000);
  return Promise.resolve(values);
}

export default function DemoPage() {
  const [open, setOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      dummy: "",
    },
  });

  const firstMutation = useMutation({
    mutationFn: simulateMutation,
    onSuccess(data) {
      setOpen(true);
      console.log(data);
    },
    onError(error) {
      console.log({ error });
    },
  });

  const onSubmit = (values) => {
    firstMutation.mutate(values);
  };

  return (
    <Page>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <input
          type="text"
          placeholder="Enter a name"
          {...form.register("dummy")}
        />
        <ButtonWithLoader
          type="submit"
          disabledAndLoading={firstMutation.isPending}
        >
          Submit
        </ButtonWithLoader>
      </form>

      <Dialog open={open} onOpenChange={setOpen}>
        <BasicDialog
          afterSuccess={() => {
            setOpen(false);
            const values = form.getValues();
            firstMutation.mutate(values);
          }}
        />
      </Dialog>
    </Page>
  );
}

function BasicDialog({ afterSuccess }) {
  const secondMutation = useMutation({
    mutationFn: simulateMutation,
    onSuccess(data) {
      console.log({ data });
      afterSuccess();
    },
    onError(error) {
      console.log({ error });
    },
  });
  return (
    <DialogContentBasic title="Hello World">
      <ButtonWithLoader
        size="2"
        intent="danger"
        onClick={() => secondMutation.mutate({ otp: "234567" })}
        disabledAndLoading={secondMutation.isPending}
      >
        Initiate
      </ButtonWithLoader>
    </DialogContentBasic>
  );
}

DashboardLayoutWrapper(DemoPage);

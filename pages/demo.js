import { useForm } from "react-hook-form";
import { ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogContentBasic } from "@/components/ui/dialog";
import { Page } from "@/components/ui/page";
import { useToast } from "@/hooks/use-toast";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { sleep } from "@/utils";
import { useMutation } from "@tanstack/react-query";
import { createContext, useContext, useState } from "react";

const DemoContext = createContext();

async function simulateMutation(values) {
  await sleep(2000);
  return Promise.resolve(values);
}

function DemoPage() {
  const [state, setState] = useDemo();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      dummy: "",
    },
  });

  const firstMutation = useMutation({
    mutationFn: simulateMutation,
    onSuccess(data) {
      if (data.detail === "Ola") {
        setOpen(true);
      } else {
        setState({ ...state, ola: "pla" });
        toast({ title: "First Mutation Successfully" });
      }
    },
    onError(error) {
      console.log({ error });
    },
  });

  const onSubmit = () => {
    firstMutation.mutate({ detail: "Ola" });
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
  const { toast } = useToast();
  const [state, setState] = useDemo();

  const secondMutation = useMutation({
    mutationFn: simulateMutation,
    onSuccess(data) {
      setState({ ...state, pola: "ola" });
      toast({ title: "Second Mutation Successfully" });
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

export default function Wrapper() {
  const [state, setState] = useState({ nola: "tola" });
  return (
    <DemoContext.Provider value={[state, setState]}>
      <DemoPage />
      {JSON.stringify(state)}
    </DemoContext.Provider>
  );
}

function useDemo() {
  return useContext(DemoContext);
}

DashboardLayoutWrapper(Wrapper);

"use client";

import { Button } from "@/components/ui/button";
import { ToastAction } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";

export default function Form() {
  const { toast } = useToast();
  return (
    <div className="space-x-4">
      <Button
        intent="primary"
        onClick={() => {
          toast({
            title: "This is title",
            description: "here goes the description",
            action: (
              <ToastAction altText="There is something">Undo</ToastAction>
            ),
          });
        }}
      >
        Button
      </Button>
    </div>
  );
}

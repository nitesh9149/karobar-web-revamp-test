import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MultiButtons = ({ buttons, selected, setSelected, className = "" }) => {
  return (
    <div className={cn("flex gap-2", className)}>
      {buttons?.map(({ label, value }) => (
        <Button
          key={value}
          intent={selected === value ? "primaryAccent" : "neutralAccent"}
          size="2"
          type="button"
          className="font-normal text-default-secondary"
          onClick={() => setSelected(value)}
        >
          <span>{label}</span>
        </Button>
      ))}
    </div>
  );
};

export default MultiButtons;

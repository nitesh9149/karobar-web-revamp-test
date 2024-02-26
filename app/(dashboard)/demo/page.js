"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

export default function DemoPage() {
  return (
    <section>
      <div>
        <CheckboxPrimitive.Root className="flex items-center justify-center size-8 rounded-4 border border-border data-[state=checked]:bg-fill-primary">
          <CheckboxPrimitive.Indicator className="flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m4.5 12.75 6 6 9-13.5"
              />
            </svg>
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
      </div>
      here
    </section>
  );
}

"use client";
import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cn } from "@/lib/utils";
import { BodyMd, HeadingMd } from "./typography";
import { Button } from "./button";

const Accordion = ({ accordion_list }) => (
  <AccordionPrimitive.Root
    className="w-full border-0"
    type="single"
    defaultValue={`item-${accordion_list[0].id}`}
    collapsible
  >
    {...accordion_list.map(({ title, desc, id, video }) => (
      <AccordionItem key={id} value={`item-${id}`}>
        <AccordionTrigger>
          <HeadingMd className="py-4">{title}</HeadingMd>
        </AccordionTrigger>
        <AccordionContent>
          <BodyMd className="text-default-secondary pb-4" weight={"400"}>
            {desc}
          </BodyMd>
          {video && (
            <Button className="px-0 py-0" intent="link">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
              >
                <g>
                  <path
                    fill="#3AB98D"
                    d="M7.1 10.5l3.25-2.083A.47.47 0 0010.583 8a.47.47 0 00-.233-.417L7.1 5.5a.459.459 0 00-.509-.025.47.47 0 00-.258.442v4.166c0 .2.086.348.258.442A.459.459 0 007.1 10.5zm.9 4.167a6.492 6.492 0 01-2.6-.525 6.732 6.732 0 01-2.117-1.425A6.733 6.733 0 011.858 10.6 6.492 6.492 0 011.333 8c0-.922.175-1.789.525-2.6a6.732 6.732 0 011.425-2.117c.6-.6 1.306-1.075 2.117-1.425A6.492 6.492 0 018 1.333c.922 0 1.789.175 2.6.525.81.35 1.516.825 2.116 1.425.6.6 1.075 1.306 1.425 2.117.35.811.525 1.678.525 2.6 0 .922-.175 1.789-.525 2.6a6.733 6.733 0 01-1.425 2.117c-.6.6-1.305 1.075-2.116 1.425a6.492 6.492 0 01-2.6.525z"
                  ></path>
                </g>
              </svg>
              Watch Video
            </Button>
          )}
        </AccordionContent>
      </AccordionItem>
    ))}
  </AccordionPrimitive.Root>
);

const AccordionItem = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <AccordionPrimitive.Item
      className={cn(
        "border border-border my-4 px-4 rounded-4 overflow-hidden first:mt-0 focus-within:relative focus-within:z-10",
        className
      )}
      {...props}
      ref={forwardedRef}
    >
      {children}
    </AccordionPrimitive.Item>
  )
);
AccordionItem.displayName = AccordionPrimitive.Item.displayName;

const AccordionTrigger = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "min-h-[60px] text-left group flex flex-1 cursor-default items-center justify-between",
          className
        )}
        {...props}
        ref={forwardedRef}
      >
        {children}
        <span className="material-symbols-outlined text-default-secondary ease-[cubic-bezier(0.87,_0,_0.13,_1)] transition-transform duration-300 group-data-[state=open]:rotate-180">
          expand_more
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
);
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;
const AccordionContent = React.forwardRef(
  ({ children, className, ...props }, forwardedRef) => (
    <AccordionPrimitive.Content
      className={cn(
        "data-[state=open]:animate-slideDown data-[state=closed]:animate-slideUp overflow-hidden",
        className
      )}
      {...props}
      ref={forwardedRef}
    >
      <div className="pb-4">{children}</div>
    </AccordionPrimitive.Content>
  )
);
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export default Accordion;

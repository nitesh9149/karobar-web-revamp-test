import { Fragment, useState } from "react";
import {
  ComboBox,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
} from "react-aria-components";

export default function Home() {
  return (
    <section className="space-y-6">
      <ComboBox>
        <Label>Person</Label>
        <Input className="group px-3 h-9   flex items-center ring-offset-2 ring-offset-soft justify-between outline-none focus-visible:ring-2 focus-visible:ring-focus transition py-2 rounded-4  disabled:cursor-not-allowed disabled:text-disabled disabled:bg-surface-disabled relative hover:bg-secondary active:border-hover active:bg-secondary bg-background focus:outline-none data-[placeholder]:text-default-tertiary text-default text-16 border-border border hover:border-hover" />
        <Popover className="w-[--trigger-width] relative z-50 max-h-96 overflow-hidden rounded-4 border bg-background border-border text-default shadow-5">
          <ListBox items={people}>
            {(people) => (
              <ListBoxItem
                className="relative pr-1.5 py-2 text-14 flex w-full rounded-3 select-none items-center pl-1.5"
                textValue={people.name}
              >
                {({ isSelected }) => (
                  <Fragment>
                    {isSelected && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="none"
                        viewBox="0 0 16 16"
                        className="w-4 h-4 text-icon-primary"
                      >
                        <mask
                          id="mask0_2046_785"
                          style={{ maskType: "alpha" }}
                          width="16"
                          height="16"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                        </mask>
                        <g mask="url(#mask0_2046_785)">
                          <path
                            fill="currentColor"
                            d="M6.367 10.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475l-6.134 6.133a.64.64 0 01-.466.2.64.64 0 01-.467-.2L3.033 8.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L6.367 10.1z"
                          ></path>
                        </g>
                      </svg>
                    )}

                    <span className="ml-2">{people.name}</span>
                  </Fragment>
                )}
              </ListBoxItem>
            )}
          </ListBox>
        </Popover>
      </ComboBox>
    </section>
  );
}

const people = [
  { id: 1, name: "Durward Reynolds" },
  { id: 2, name: "Kenton Towne" },
  { id: 3, name: "Therese Wunsch" },
  { id: 4, name: "Benedict Kessler" },
  { id: 5, name: "Katelyn Rohan" },
];

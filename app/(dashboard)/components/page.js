"use client";
import { MenuIcon } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipArrow,
} from "@/components/ui/tooltip";
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function Section({ children }) {
  return <section className="space-y-4 text-center">{children}</section>;
}

function ShowCase({ children }) {
  return (
    <div className="p-6 space-y-8 border-2 rounded-4 border-border">
      {children}
    </div>
  );
}

function HorizontalSpace4({ children }) {
  return <div className="space-x-4">{children}</div>;
}

export default function Components() {
  return (
    <div className="space-y-4">
      <Section>
        <h1>Button</h1>
        <ShowCase>
          <HorizontalSpace4>
            <Button intent="primary" size="small">
              Button 1
            </Button>
            <Button intent="primary" size="medium">
              Button 1
            </Button>
            <Button intent="primary" size="normal">
              Button 1
            </Button>
            <Button intent="primary" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Button intent="secondary" size="small">
              Button 1
            </Button>
            <Button intent="secondary" size="medium">
              Button 1
            </Button>
            <Button intent="secondary" size="normal">
              Button 1
            </Button>
            <Button intent="secondary" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Button intent="primaryAccent" size="small">
              Button 1
            </Button>
            <Button intent="primaryAccent" size="medium">
              Button 1
            </Button>
            <Button intent="primaryAccent" size="normal">
              Button 1
            </Button>
            <Button intent="primaryAccent" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Button intent="outline" size="small">
              Button 1
            </Button>
            <Button intent="outline" size="medium">
              Button 1
            </Button>
            <Button intent="outline" size="normal">
              Button 1
            </Button>
            <Button intent="outline" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>

          <HorizontalSpace4>
            <Button intent="neutralAccent" size="small">
              Button 1
            </Button>
            <Button intent="neutralAccent" size="medium">
              Button 1
            </Button>
            <Button intent="neutralAccent" size="normal">
              Button 1
            </Button>
            <Button intent="neutralAccent" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>

          <HorizontalSpace4>
            <Button intent="link" size="small">
              Button 1
            </Button>
            <Button intent="link" size="medium">
              Button 1
            </Button>
            <Button intent="link" size="normal">
              Button 1
            </Button>
            <Button intent="link" size="large">
              Button 1
            </Button>
          </HorizontalSpace4>
        </ShowCase>
      </Section>
      <Section>
        <h1>Icon Button</h1>
        <ShowCase>
          <div className="space-x-4">
            <IconButton size="small">
              <MenuIcon />
            </IconButton>
            <IconButton size="medium">
              <MenuIcon />
            </IconButton>
            <IconButton>
              <MenuIcon />
            </IconButton>
            <IconButton size="large">
              <MenuIcon />
            </IconButton>
          </div>
          <div className="space-x-4">
            <IconButton intent="secondary" size="small">
              <MenuIcon />
            </IconButton>
            <IconButton intent="secondary" size="medium">
              <MenuIcon />
            </IconButton>
            <IconButton intent="secondary">
              <MenuIcon />
            </IconButton>
            <IconButton intent="secondary" size="large">
              <MenuIcon />
            </IconButton>
          </div>
        </ShowCase>
      </Section>
      <Section>
        <h1>Badge</h1>
        <ShowCase>
          <HorizontalSpace4>
            <Badge>Badge 1</Badge>
            <Badge size="2">Badge 2</Badge>
            <Badge intent="primarySoft">Badge 3</Badge>
            <Badge intent="primarySoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="primaryOutline">Badge 3</Badge>
            <Badge intent="primaryOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="primarySurface">Badge 3</Badge>
            <Badge intent="primarySurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Badge intent="neutralSolid">Badge 1</Badge>
            <Badge intent="neutralSolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="neutralSoft">Badge 3</Badge>
            <Badge intent="neutralSoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="neutralOutline">Badge 3</Badge>
            <Badge intent="neutralOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="neutralSurface">Badge 3</Badge>
            <Badge intent="neutralSurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>

          <HorizontalSpace4>
            <Badge intent="secondarySolid">Badge 1</Badge>
            <Badge intent="secondarySolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="secondarySoft">Badge 3</Badge>
            <Badge intent="secondarySoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="secondaryOutline">Badge 3</Badge>
            <Badge intent="secondaryOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="secondarySurface">Badge 3</Badge>
            <Badge intent="secondarySurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Badge intent="cyanSolid">Badge 1</Badge>
            <Badge intent="cyanSolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="cyanSoft">Badge 3</Badge>
            <Badge intent="cyanSoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="cyanOutline">Badge 3</Badge>
            <Badge intent="cyanOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="cyanSurface">Badge 3</Badge>
            <Badge intent="cyanSurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Badge intent="errorSolid">Badge 1</Badge>
            <Badge intent="errorSolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="errorSoft">Badge 3</Badge>
            <Badge intent="errorSoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="errorOutline">Badge 3</Badge>
            <Badge intent="errorOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="errorSurface">Badge 3</Badge>
            <Badge intent="errorSurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Badge intent="infoSolid">Badge 1</Badge>
            <Badge intent="infoSolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="infoSoft">Badge 3</Badge>
            <Badge intent="infoSoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="infoOutline">Badge 3</Badge>
            <Badge intent="infoOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="infoSurface">Badge 3</Badge>
            <Badge intent="infoSurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
          <HorizontalSpace4>
            <Badge intent="orangeSolid">Badge 1</Badge>
            <Badge intent="orangeSolid" size="2">
              Badge 2
            </Badge>
            <Badge intent="orangeSoft">Badge 3</Badge>
            <Badge intent="orangeSoft" size="2">
              Badge 4
            </Badge>
            <Badge intent="orangeOutline">Badge 3</Badge>
            <Badge intent="orangeOutline" size="2">
              Badge 4
            </Badge>
            <Badge intent="orangeSurface">Badge 3</Badge>
            <Badge intent="orangeSurface" size="2">
              Badge 4
            </Badge>
          </HorizontalSpace4>
        </ShowCase>
      </Section>

      <Section>
        <h1>CheckBox</h1>
        <ShowCase>
          <div className="flex items-center gap-x-3">
            <Checkbox defaultChecked id="checkbox1" intent="primary" />
            <label htmlFor="checkbox1">Checkbox 1</label>
          </div>
          <div className="flex items-center gap-x-3">
            <Checkbox defaultChecked id="checkbox2" intent="neutral" />
            <label htmlFor="checkbox2" className="flex items-center gap-x-3">
              Checkbox 2
            </label>
          </div>

          <div className="flex items-center gap-x-3">
            <Checkbox disabled defaultChecked id="checkbox3" intent="primary" />
            <label htmlFor="checkbox3">Checkbox 3</label>
          </div>

          <div className="flex items-center gap-x-3">
            <Checkbox disabled defaultChecked id="checkbox4" intent="neutral" />
            <label htmlFor="checkbox4">Checkbox 4</label>
          </div>
        </ShowCase>
      </Section>
      <Section>
        <h1>Avatar</h1>
        <ShowCase>
          <div className="flex items-center gap-10">
            {[...Array(5).keys()].map((id) => (
              <Avatar key={id + 1} variant="solid" size={id + 1}>
                <AvatarImage
                  src="https://github.com/shadcn.png"
                  alt="@shadcn"
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <div className="flex items-center gap-10">
            {[...Array(5).keys()].map((id) => (
              <Avatar key={id + 1} variant="solid" size={id + 1}>
                <AvatarImage src={undefined} alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <div className="flex items-center gap-10">
            {[...Array(5).keys()].map((id) => (
              <Avatar key={id + 1} variant="soft" size={id + 1}>
                <AvatarImage src={undefined} alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </ShowCase>
      </Section>
      <Section>
        <h1>Tooltip</h1>
        <ShowCase>
          <div className="flex gap-x-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button>Hover</Button>
                </TooltipTrigger>
                <TooltipContent>
                  Create new view
                  <p className="text-left text-default-tertiary">Ctrl + \</p>
                  <TooltipArrow />
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button>Hover</Button>
                </TooltipTrigger>
                <TooltipContent>
                  Tooltip Content
                  <TooltipArrow />
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </ShowCase>
      </Section>
      <Section>
        <h1>Empty State</h1>
        <ShowCase>
          <div className="space-y-8">
            <Empty>
              <figure className="rounded-full mb-6 w-56 aspect-square bg-fill mx-auto"></figure>
              <EmptyTitle>No Parties Data Found</EmptyTitle>
              <EmptyDescription>
                Please search different party name or create new party.
              </EmptyDescription>
              <EmptyFooter>
                <Button>Add New Party</Button>
                <Button intent="secondary">Delete Party</Button>
              </EmptyFooter>
            </Empty>
          </div>
        </ShowCase>
      </Section>
      <Section>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">Show Dialog</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                account and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel intent="neutralAccent">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction intent="secondary">Action</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Section>
      <Section className="w-full h-[500px]">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button intent="outline">Dropdown</Button>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent>
              <DropdownMenuLabel>Label</DropdownMenuLabel>
              <DropdownMenuGroup>
                <DropdownMenuItem disabled>Text</DropdownMenuItem>
                <DropdownMenuItem intent="error">Text</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem intent="primary">
                  <DropdownMenuIcon>
                    <span className="material-symbols-outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </DropdownMenuIcon>
                  Texta
                  <DropdownMenuShortcut>
                    <span className="material-symbols-outlined">⌘+t</span>
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem intent="error">
                  <DropdownMenuIcon>
                    <span className="material-symbols-outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </DropdownMenuIcon>
                  Texta
                  <DropdownMenuShortcut>
                    <span className="material-symbols-outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem intent="error" disabled>
                  <DropdownMenuIcon>
                    <span className="material-symbols-outlined">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </DropdownMenuIcon>
                  Texta
                  <DropdownMenuShortcut>
                    <span className="material-symbols-outlined">⌘+t</span>
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem intent="error">
                <DropdownMenuIcon>
                  <span className="material-symbols-outlined">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </DropdownMenuIcon>
                Texta
                <DropdownMenuShortcut>
                  <span className="material-symbols-outlined">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M6.59396 4.46066C6.78141 4.2732 7.08533 4.2732 7.27278 4.46066L10.4728 7.66066C10.5628 7.75068 10.6134 7.87277 10.6134 8.00007C10.6134 8.12738 10.5628 8.24947 10.4728 8.33949L7.27278 11.5394C7.08533 11.727 6.78141 11.727 6.59396 11.5394C6.40651 11.352 6.40651 11.0481 6.59396 10.8607L9.45455 8.00007L6.59396 5.13949C6.40651 4.95203 6.40651 4.64812 6.59396 4.46066Z"
                        fill="currentColor"
                      />
                    </svg>
                  </span>
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </Section>

      <Section>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Checkbox</Button>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuCheckboxItem>Text</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Text</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Text</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked>
                  Text
                </DropdownMenuCheckboxItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </Section>
      <Section>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Radio</Button>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent>
              <DropdownMenuRadioGroup value="first">
                <DropdownMenuRadioItem value="first">
                  first
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="second">
                  second
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="third">
                  third
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </Section>
    </div>
  );
}

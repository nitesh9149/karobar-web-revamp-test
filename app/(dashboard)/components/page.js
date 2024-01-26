"use client";
import React from "react";
import { MenuIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogAction,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "next-themes";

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
  const { setTheme } = useTheme();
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
        <h1>Alert Dialog</h1>
        <ShowCase>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button>Trigger Alert Dialog</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Title</AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogDescription>
                Lorem ipsum, dolor sit amet consectetur adipisicing elit.
                Facere, commodi nobis corporis, voluptates perspiciatis vitae
                cum ad alias ab nostrum adipisci inventore tempore
                necessitatibus, doloremque assumenda illum aperiam dicta iure.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button size="normal" intent="outline">
                    Cancel
                  </Button>
                </AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button size="normal" intent="secondary">
                    Action
                  </Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </ShowCase>
      </Section>
      <Section>
        <h1>Dialog Modal</h1>
        <ShowCase>
          <Dialog>
            <DialogTrigger asChild>
              <Button intent="secondary">Dialog Trigger</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Here is the title for the dialog of the world and the nicest
                  thing
                </DialogTitle>
                <DialogDescription>
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                  Dolores voluptate aut, saepe beatae explicabo quos laudantium
                  sit tempora, in, ipsa minus accusantium est quae quidem
                  perferendis harum! Magni, labore cum.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>
                <Button intent="primary">Okay</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ShowCase>
      </Section>
      <Section>
        <h1>Select</h1>
        <ShowCase>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select a fruit" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Fruits</SelectLabel>
                {[...Array(20).keys()].map((id) => (
                  <SelectItem key={id} value={id}>
                    Fruit {id}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Vegetables</SelectLabel>
                {[...Array(20).keys()].map((id) => (
                  <SelectItem key={id + 20} value={id + 20}>
                    Vegetable {id + 20}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </ShowCase>
      </Section>

      <div>
        <Button onClick={() => setTheme("light")}>Light</Button>
        <Button intent="secondary" onClick={() => setTheme("dark")}>
          Dark
        </Button>
        <Button onClick={() => setTheme("classic")}>Semi Light</Button>
      </div>
      <p className="text-32">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid modi
        quibusdam ut suscipit in iste nemo doloremque! Consectetur suscipit ad
        quidem ipsum, delectus alias similique numquam dolorem expedita, eaque
        maxime. Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquid
        modi quibusdam ut suscipit in iste nemo doloremque! Consectetur suscipit
        ad quidem ipsum, delectus alias similique numquam dolorem expedita,
        eaque maxime. Lorem ipsum dolor sit amet consectetur adipisicing elit.
        Aliquid modi quibusdam ut suscipit in iste nemo doloremque! Consectetur
        suscipit ad quidem ipsum, delectus alias similique numquam dolorem
        expedita, eaque maxime.
      </p>
    </div>
  );
}

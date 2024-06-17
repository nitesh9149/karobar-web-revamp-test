import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxInput,
} from "@/components/ui/combobox";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Transition } from "@headlessui/react";
import { useState } from "react";

export default function Example() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(people[1]);

  const filteredPeople =
    query === ""
      ? people
      : people.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase());
        });

  return (
    <div className="mx-auto h-screen w-52 pt-20">
      <Dialog>
        <DialogTrigger asChild>
          <Button intent="danger">Trigger</Button>
        </DialogTrigger>
        <DialogContentBasic>
          <Combobox value={selected} onChange={(value) => setSelected(value)}>
            <ComboboxInput
              placeholder="Enter a Person name"
              displayValue={(person) => person?.name}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Transition
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
              afterLeave={() => setQuery("")}
            >
              <ComboboxContent sameAsInputWidth portal={false}>
                {filteredPeople.map((person) => (
                  <ComboboxItem key={person.id} value={person}>
                    {person.name}
                  </ComboboxItem>
                ))}
              </ComboboxContent>
            </Transition>
          </Combobox>
        </DialogContentBasic>
      </Dialog>
    </div>
  );
}

const people = [
  { id: 1, name: "Tom Cook" },
  { id: 2, name: "Wade Cooper" },
  { id: 3, name: "Tanya Fox" },
  { id: 4, name: "Arlene Mccoy" },
  { id: 5, name: "Devon Webb" },
];

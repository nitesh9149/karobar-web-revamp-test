import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

const useAnimalStore = create(
  persist(
    (set) => ({
      hen: 0,
      cat: 0,
      dog: 0,
      addHen: () => set((state) => ({ hen: state.hen + 1 })),
      addCat: () => set((state) => ({ cat: state.cat + 1 })),
      addDog: () => set((state) => ({ dog: state.dog + 1 })),
    }),
    { name: "animal-store" }
  )
);

export default function DemoPage() {
  return (
    <div>
      <CatCount />
      <DogCount />
      <HenCount />
    </div>
  );
}

function HenCount() {
  const { hen, addHen } = useAnimalStore(
    useShallow((state) => ({
      hen: state.hen,
      addHen: state.addHen,
    }))
  );

  return <button onClick={addHen}>{hen} Hen</button>;
}

function DogCount() {
  const { dog, addDog } = useAnimalStore(
    useShallow((state) => ({
      dog: state.dog,
      addDog: state.addDog,
    }))
  );

  return <button onClick={addDog}>{dog} Dog</button>;
}

function CatCount() {
  const { cat, addCat } = useAnimalStore(
    useShallow((state) => ({
      cat: state.cat,
      addCat: state.addCat,
    }))
  );

  return <button onClick={addCat}>{cat} Cat</button>;
}

DashboardLayoutWrapper(DemoPage);

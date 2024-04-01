"use client";
import React, { useEffect, useState } from "react";

export default function DemoIndexPage() {
  const [defaultValue, setDefaultValue] = useState("ola");

  useEffect(() => {
    setTimeout(() => {
      setDefaultValue(Math.random());
    }, 5000);
  }, []);

  return <input defaultValue={defaultValue} />;
}

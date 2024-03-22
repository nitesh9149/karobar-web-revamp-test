"use client";

import React, { Fragment } from "react";
import { Button } from "./ui/button";
import { signOut, useSession } from "next-auth/react";

export function LogoutButton() {
  const session = useSession();
  return (
    <Fragment>
      <Button intent="danger" onClick={() => signOut()}>
        Logout
      </Button>
      <p>{JSON.stringify(session?.data?.user)}</p>
    </Fragment>
  );
}

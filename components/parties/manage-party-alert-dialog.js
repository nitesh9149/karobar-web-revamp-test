"use client";

import React from "react";
import {
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";

function ManagePartyAlertDialog() {
  return (
    <AlertDialogContentBasic
      title="Cannot Delete This Party"
      description="You can't delete this party because there are transactions linked
          to it. Please remove or settle the transactions before deleting the
          party."
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            Okay, Got It
          </Button>
        </AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
}

export { ManagePartyAlertDialog };

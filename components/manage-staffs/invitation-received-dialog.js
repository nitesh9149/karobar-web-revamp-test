import React from "react";
import { BodyMd, HeadingMd } from "../ui/typography";
import { Button } from "../ui/button";
import { DialogContentBasic, DialogFooter } from "../ui/dialog";
import { Card, CardBody } from "../ui/card";
import Avatar from "../avatar";

const InvitationReceivedDialogContent = ({
  title,
  description,
  leadingNode,
  children,
}) => {
  return (
    <DialogContentBasic
      className="max-w-[500px]"
      title={title}
      description={description}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBasic>
  );
};
const InvitiationReceivedSection = ({
  invitedBy = "Ram Karki",
  businesss = "Hamro Pasal",
}) => {
  return (
    <div className="py-4">
      <Card className="p-3 bg-secondary">
        <div className="flex items-center gap-2">
          <Avatar fallback="HP" size="2" />
          <CardBody>
            <HeadingMd>{businesss}</HeadingMd>
            <BodyMd weight="400">By {invitedBy}</BodyMd>
          </CardBody>
        </div>
      </Card>
      <DialogFooter>
        <Button size="2" intent="outline" className="text-error">
          Reject
        </Button>
        <Button size="2">Accept</Button>
      </DialogFooter>
    </div>
  );
};

export { InvitationReceivedDialogContent, InvitiationReceivedSection };

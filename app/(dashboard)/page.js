"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import React from "react";

export default function DashboardPage() {
  return (
    <Page>
      <PageHeader back title="Apple iPhone">
        <Badge intent="secondarySurface">Expire on 7 Days</Badge>
        <PageActions>
          <Button size="2" intent="secondary">
            Reduce Stock
          </Button>
          <Button size="2">Add Stock</Button>
        </PageActions>
      </PageHeader>
    </Page>
  );
}

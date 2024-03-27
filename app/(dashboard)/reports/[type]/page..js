import {
  ChevronDown,
  DownloadIcon,
  ImportIcon,
  PrintIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import React from "react";

const ReportTypePage = ({ params: { type } }) => {
  return (
    <Page>
      <div className="flex">
        <PageHeader title={type} />
        <PageActions>
          <Button iconStart={PrintIcon} size="2" intent="outline">
            Print PDF
          </Button>
          <div className="flex">
            <Button iconStart={DownloadIcon} size="2" intent="outline">
              Download PDF
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  size="2"
                  label="Import Parties"
                  className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
                >
                  <ChevronDown />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <DropdownMenuIcon>
                    <ImportIcon />
                  </DropdownMenuIcon>
                  Download Pdf
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <DropdownMenuIcon>
                    <ImportIcon />
                  </DropdownMenuIcon>
                  Download Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </PageActions>
      </div>
    </Page>
  );
};

export default ReportTypePage;

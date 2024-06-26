import React from "react";
import { PageActions, PageHeader } from "../ui/page";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { IconButton } from "../ui/icon-button";
import { ChevronDown, DownloadIcon, ImportIcon, PrintIcon } from "../icons";

const ReportSectionHeaders = ({
  title,
  handlePrint,
  handleDownload,
  handleExport,
  isLoading,
}) => {
  return (
    <div className="flex flex-col md:flex-row jsutify-start md:items-center gap-2">
      <PageHeader back title={title} />
      <PageActions>
        <Button
          iconStart={PrintIcon}
          size="2"
          intent="outline"
          onClick={handlePrint}
          disabled={isLoading}
        >
          Print PDF
        </Button>
        <div className="flex">
          <Button
            iconStart={DownloadIcon}
            size="2"
            className="rounded-r-none"
            onClick={handleDownload}
            disabled={isLoading}
          >
            Download PDF
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                size="2"
                label="View Download Options"
                className="rounded-l-none bg-fill-primary-hover"
                disabled={isLoading}
              >
                <ChevronDown />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleDownload}>
                <DropdownMenuIcon>
                  <ImportIcon />
                </DropdownMenuIcon>
                Download Pdf
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExport}>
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
  );
};

export { ReportSectionHeaders };

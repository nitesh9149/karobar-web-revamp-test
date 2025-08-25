"use client";
import * as React from "react";
import { SearchIcon } from "./icons";
import { SearchInput } from "./ui/input";
import { IconButton } from "./ui/icon-button";
import { useTranslation } from "@/lib/next-i18next";

const ExpandableSearch = React.forwardRef(function (
  { className, value, onChange, placeholder = "search", ...props },
  ref,
) {
  const { t } = useTranslation();
  const [showSearchInput, setShowSearchInput] = React.useState(false);

  return (
    <>
      {showSearchInput ? (
        <div>
          <SearchInput
            autoFocus
            ref={ref}
            size="slim"
            value={value}
            onValueChange={onChange}
            placeholder={t(placeholder)}
            {...props}
          />
        </div>
      ) : (
        <IconButton
          label="Search"
          intent="neutralOutline"
          onClick={() => setShowSearchInput(!showSearchInput)}
        >
          <SearchIcon />
        </IconButton>
      )}
    </>
  );
});

ExpandableSearch.displayName = "ExpandableSearch";

export { ExpandableSearch };

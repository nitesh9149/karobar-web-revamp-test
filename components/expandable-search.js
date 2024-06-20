"use client";
import * as React from "react";
import { SearchIcon } from "./icons";
import { SearchInput } from "./ui/input";
import { IconButton } from "./ui/icon-button";

const ExpandableSearch = React.forwardRef(function (
  { className, value, onChange, placeholder = "Search", ...props },
  ref
) {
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
            autoFocus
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

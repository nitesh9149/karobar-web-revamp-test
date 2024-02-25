"use client";
import * as React from "react";
import { SearchIcon } from "./icons";
import { SearchInput } from "./ui/input";
import { IconButton } from "./ui/icon-button";

const ExpandableSearch = React.forwardRef(function (
  { className, placeholder = "Search", ...props },
  ref
) {
  const [search, setSearch] = React.useState("");
  const [showSearchInput, setShowSearchInput] = React.useState(false);

  return (
    <>
      {showSearchInput ? (
        <div>
          <SearchInput
            ref={ref}
            size="slim"
            value={search}
            onValueChange={setSearch}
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

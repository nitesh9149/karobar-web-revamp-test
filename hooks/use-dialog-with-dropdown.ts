import * as React from "react";

function useDialogWithDropdown() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  function handleDialogItemOpenChange(open: boolean) {
    setDialogOpen(open);
    if (open === false) {
      setDropdownOpen(false);
    }
  }

  return {
    dialogOpen,
    dropdownOpen,
    handleDialogItemOpenChange,
    setDropdownOpen,
  };
}

export { useDialogWithDropdown };

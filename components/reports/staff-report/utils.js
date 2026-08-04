const getEntryDateLabel = (isUpdated) =>
  isUpdated ? "modifiedOn" : "createdOn";

const getEntryDate = (row, isUpdated) =>
  (isUpdated ? row?.modified_on : row?.created_on) ?? row?.date;

const isUpdatedActivity = (activityValue) =>
  activityValue === "lastModifiedEntries";

export { getEntryDate, getEntryDateLabel, isUpdatedActivity };

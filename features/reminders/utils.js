import { formatDate } from "date-fns";

function formatBackendDate(date) {
  return date ? formatDate(new Date(date), "yyyy-MM-dd") : "";
}

function getUTCDateTime(date, time) {
  const localSetupTimeString = new Date(formatBackendDate(date) + " " + time);
  const isoString = localSetupTimeString.toISOString();
  const [dateString, timeString] = isoString.split("T");
  const [hours, minutes, seconds] = timeString.split(":");
  const formattedSeconds = seconds.split(".")[0];
  return {
    utcDate: dateString,
    utcTime: `${hours}:${minutes}:${formattedSeconds}`,
  };
}

function getLocaleTime(isoString) {
  if (isoString) {
    // Parse the string into a Date object
    const date = new Date(isoString);

    // Extract local hours, minutes, and seconds
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  }
}
export { getUTCDateTime, getLocaleTime };

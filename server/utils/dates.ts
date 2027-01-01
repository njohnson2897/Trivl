const CT_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// A date as YYYY-MM-DD in Central Time, the app's daily reset timezone
export const toDateCT = (date = new Date()) => CT_DATE_FORMAT.format(date);

const CT_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  hour: "numeric",
  hourCycle: "h23",
  weekday: "short",
});

// The hour (0-23) and weekday ("Sat") a moment falls on in Central Time
export const timeCT = (date: Date) => {
  const parts = CT_TIME_FORMAT.formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { hour: Number(get("hour")), weekday: get("weekday") };
};
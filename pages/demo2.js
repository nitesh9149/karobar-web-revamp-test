import { DateRangeFilter } from "@/components/date-range-filter";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { cn } from "@/utils";
import BikramSambat from "@askbuddie/bikram-sambat";
import { Fragment, useState } from "react";

const monthNames = BikramSambat.getMonthNames("en");

export default function Demo2() {
  const [date1, setDate1] = useState();
  const [date2, setDate2] = useState(new Date());

  const [range1, setRange1] = useState({ from: new Date(), to: new Date() });
  const [range2, setRange2] = useState({ from: new Date(), to: new Date() });

  return (
    <Page className="flex flex-col gap-y-4">
      {/* <section className="flex flex-col gap-y-2.5">
        <h2>Single Calendar</h2>
        <div className="flex gap-x-4">
          <NepaliCalendar mode="single" selected={date1} onSelect={setDate1} />
          <Calendar mode="single" selected={date2} onSelect={setDate2} />
        </div>
      </section> */}

      <section className="flex flex-col gap-y-2.5">
        <h2>Range Calendar</h2>
        <div className="flex gap-x-4">
          <DateRangeFilter selected={range2} onSelect={setRange2} />
          <NepaliCalendar mode="range" selected={range1} onSelect={setRange1} />
        </div>
      </section>
    </Page>
  );
}

function NepaliCalendar({ mode, selected, onSelect }) {
  const [month, setMonth] = useState(() => {
    if (mode === "single") {
      return selected ? BikramSambat.fromAD(selected) : new BikramSambat();
    } else if (mode === "range") {
      const from = selected?.from;
      return from ? BikramSambat.fromAD(from) : new BikramSambat();
    }
  });

  const monthStartDate = month.startOfMonth();
  const monthStartDayOfWeek = monthStartDate.getDayOfWeek();
  const totalDaysInMonth = month.getDaysInMonth();

  const days = new Array(monthStartDayOfWeek).fill(null);

  for (let i = 0; i < totalDaysInMonth; i++) {
    days.push(new BikramSambat(month).startOfMonth().addDays(i));
  }

  function nextMonth() {
    setMonth(new BikramSambat(month).addMonths(1));
  }

  function prevMonth() {
    setMonth(new BikramSambat(month).addMonths(-1));
  }

  function handleDayClick(day) {
    if (mode === "single") {
      const selectedBSDate = selected
        ? BikramSambat.fromAD(selected)
        : undefined;

      if (selectedBSDate && selectedBSDate.isSameDay(day)) {
        onSelect(undefined);
      } else {
        const adDate = day.toAD();
        onSelect(adDate);
      }
    } else if (mode === "range") {
      let selectedBSRange = selected?.from
        ? {
            from: BikramSambat.fromAD(selected.from),
            to: selected.to ? BikramSambat.fromAD(selected.to) : undefined,
          }
        : undefined;

      const newRange = day ? addToRange(day, selectedBSRange) : undefined;
      onSelect(newRange);
    }
  }

  function isSelected(day) {
    if (mode === "single") {
      return selected && day.isSameDay(BikramSambat.fromAD(selected));
    } else if (mode === "range") {
      // Now we again need to convert the selectedRange to selectedBsRange

      if (selected?.from && selected.to) {
        const { from, to } = {
          from: BikramSambat.fromAD(selected.from),
          to: BikramSambat.fromAD(selected.to),
        };

        // console.log({
        //   selectedFrom: selected.from,
        //   selectedTo: selected.to,
        //   from,
        //   to,
        //   day,
        //   isSameDayAsFrom: day.isSameDay(from),
        //   isSameDayAsTo: day.isSameDay(to),
        //   isInBetweenFromAndTo: day.isAfter(from) && day.isBefore(to),
        //   isSelected:
        //     selected &&
        //     (day.isSameDay(from) ||
        //       day.isSameDay(to) ||
        //       (day.isAfter(from) && day.isBefore(to))),
        // });

        return (
          selected &&
          (day.isSameDay(from) ||
            day.isSameDay(to) ||
            (from.isAfter(day) && to.isBefore(day)))
        );
      }

      return false;
    }
  }

  function getRangeValue(day) {
    const { from, to } = {
      from: BikramSambat.fromAD(selected.from),
      to: BikramSambat.fromAD(selected.to),
    };

    if (from.isSameDay(day) && to.isSameDay(day)) return null;
    else if (from.isSameDay(day)) return "rangeStart";
    else if (to.isSameDay(day)) return "rangeEnd";
    else if (from.isAfter(day) && to.isBefore(day)) return "rangeMiddle";
    else return null;
  }

  function isToday(day) {
    return day.isSameDay(new BikramSambat());
  }

  return (
    <div className="p-3 w-[250px] bg-secondary  rounded-4 border border-border shadow-4 font-normal">
      <div className="space-y-4">
        <div className="pt-1 justify-center relative flex items-center">
          <Button
            intent="ghost"
            className="absolute left-1 text-icon-active rounded-3 flex items-center justify-center h-9 w-9 p-0"
            onClick={prevMonth}
          >
            <ChevronLeft />
          </Button>

          <div className="text-14 text-default font-medium">
            {monthNames[month.month - 1]} {month.year}
          </div>

          <Button
            intent="ghost"
            className="absolute right-1 text-icon-active rounded-3 flex items-center justify-center h-9 w-9 p-0"
            onClick={nextMonth}
          >
            <ChevronLeft className="rotate-180" />
          </Button>
        </div>

        <div>
          <div className="grid grid-cols-7 py-2">
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Su
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Mo
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Tu
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              We
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Th
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Fr
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Sa
            </span>
          </div>

          <div className="grid grid-cols-7">
            {days.map((day, idx) => {
              const rangePosition =
                day && mode === "range" && selected?.from && selected.to
                  ? getRangeValue(day)
                  : null;

              return (
                <Fragment key={day ? day.format("DD-MM YYYY") : idx}>
                  {day ? (
                    <span
                      onClick={() => handleDayClick(day)}
                      className={cn(
                        "cursor-pointer rounded-3 flex items-center justify-center w-full aspect-square relative overflow-hidden p-0 font-normal text-center text-14",
                        isToday(day) && "bg-surface-primary text-default",
                        isSelected(day) && "bg-fill-primary",
                        rangePosition === "rangeStart" && "rounded-r-none",
                        rangePosition === "rangeEnd" && "rounded-l-none",
                        rangePosition === "rangeMiddle" &&
                          "bg-surface-primary text-default rounded-none"
                      )}
                    >
                      {day.day}
                    </span>
                  ) : (
                    <span></span>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronLeft({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
      aria-hidden
      focusable={false}
      className={cn("text-icon-icon group-hover:text-icon-active", className)}
    >
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M10 12L6 8l4-4"
      ></path>
    </svg>
  );
}

DashboardLayoutWrapper(Demo2);

function addToRange(date, initialRange) {
  const { from, to } = initialRange || {};

  let range;

  if (!from && !to) {
    range = { from: date, to: date };
  } else if (from && !to) {
    if (from.isSameDay(date)) {
      range = undefined;
    } else if (date.isBefore(from)) {
      range = { from: date, to: from };
    } else {
      range = { from, to: date };
    }
  } else if (from && to) {
    if (from.isSameDay(date) && to.isSameDay(date)) {
      console.log("from and to same date");
      range = undefined;
    } else if (from.isSameDay(date)) {
      console.log("date and from same day");
      range = { from, to: date };
    } else if (to.isSameDay(date)) {
      console.log("date and to same day");
      range = { from: date, to: date };
    } else if (from.isBefore(date)) {
      console.log({ date, from }, date.isBefore(from), "from is before date");
      range = { from: date, to: to };
    } else if (from.isAfter(date)) {
      console.log("date is After from");
      range = { from, to: date };
    } else if (to.isAfter(date)) {
      console.log("date is after to");
      range = { from, to: date };
    } else {
      throw new Error("Invalid range");
    }
  }

  return range ? { from: range.from?.toAD(), to: range.to?.toAD() } : undefined;
}

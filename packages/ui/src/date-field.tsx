import { DatePicker, parseDate } from "@ark-ui/react/date-picker";
import { cn } from "@kaget/utils/cn";
import { fieldVariants } from "./field-frame";
import { IconButton } from "./icon-button";
import { BackIcon } from "./icons";

export type DateFieldProps = Omit<
  DatePicker.RootProps,
  | "children"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "min"
  | "max"
  | "selectionMode"
  | "asChild"
> & {
  label: string;
  /** `YYYY-MM-DD`, or empty for no date. */
  value: string;
  onValueChange: (value: string) => void;
  /** First and last date that can be picked, as `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** Today as `YYYY-MM-DD`. Shown as "Today" when picked. */
  today?: string;
  /** Shown without a date. */
  placeholder?: string;
  /** For optional dates: shows a button that removes the date. */
  clearLabel?: string;
};

const cell =
  "flex size-touch cursor-pointer items-center justify-center rounded-pill text-label focus-visible:focus-ring";

/**
 * Picks one date. The calendar opens in place under the field, so it works inside a Dialog on any
 * screen. Takes every prop of Ark UI's `DatePicker.Root`, but with dates as text.
 */
export function DateField({
  label,
  value,
  onValueChange,
  min,
  max,
  today,
  placeholder = "Pick a date",
  clearLabel,
  className,
  ...props
}: DateFieldProps) {
  const text = value
    ? new Date(`${value}T12:00:00Z`).toLocaleDateString("en-US", {
        dateStyle: "medium",
        timeZone: "UTC",
      })
    : placeholder;

  return (
    <DatePicker.Root
      locale="en-US"
      {...props}
      value={value ? [parseDate(value)] : []}
      onValueChange={(details) => onValueChange(details.value[0]?.toString() ?? "")}
      min={min ? parseDate(min) : undefined}
      max={max ? parseDate(max) : undefined}
      className={cn("flex w-full flex-col gap-4", className)}
    >
      <DatePicker.Label className={fieldVariants.form.label}>{label}</DatePicker.Label>
      <DatePicker.Control>
        <DatePicker.Trigger
          aria-label={`${label}: ${value === today ? "Today" : text}`}
          className={cn(
            fieldVariants.form.input,
            "flex cursor-pointer items-center text-left",
            !value && "text-muted",
          )}
        >
          {value && value === today ? "Today" : text}
        </DatePicker.Trigger>
      </DatePicker.Control>
      <DatePicker.Content className="rounded-card bg-ground p-10 outline-none">
        <DatePicker.View view="day">
          <DatePicker.Context>
            {(picker) => (
              <>
                <DatePicker.ViewControl className="flex items-center justify-between">
                  <DatePicker.PrevTrigger asChild>
                    <IconButton label="Previous month" className="bg-ground disabled:opacity-45">
                      <BackIcon />
                    </IconButton>
                  </DatePicker.PrevTrigger>
                  <DatePicker.RangeText className="font-bold" />
                  <DatePicker.NextTrigger asChild>
                    <IconButton label="Next month" className="bg-ground disabled:opacity-45">
                      <BackIcon className="rotate-180" />
                    </IconButton>
                  </DatePicker.NextTrigger>
                </DatePicker.ViewControl>
                <DatePicker.Table className="w-full">
                  <DatePicker.TableHead>
                    <DatePicker.TableRow>
                      {picker.weekDays.map((day) => (
                        <DatePicker.TableHeader
                          key={day.long}
                          aria-label={day.long}
                          className="text-caption font-normal text-muted"
                        >
                          {day.narrow}
                        </DatePicker.TableHeader>
                      ))}
                    </DatePicker.TableRow>
                  </DatePicker.TableHead>
                  <DatePicker.TableBody>
                    {picker.weeks.map((week) => (
                      <DatePicker.TableRow key={week[0]?.toString()}>
                        {week.map((day) => (
                          <DatePicker.TableCell key={day.toString()} value={day}>
                            <DatePicker.TableCellTrigger
                              className={cn(
                                cell,
                                "mx-auto hover:bg-track data-disabled:cursor-not-allowed data-disabled:text-control-off data-outside-range:invisible",
                                "data-today:underline data-selected:bg-lime data-selected:text-on-lime",
                              )}
                            >
                              {day.day}
                            </DatePicker.TableCellTrigger>
                          </DatePicker.TableCell>
                        ))}
                      </DatePicker.TableRow>
                    ))}
                  </DatePicker.TableBody>
                </DatePicker.Table>
              </>
            )}
          </DatePicker.Context>
        </DatePicker.View>
        {clearLabel && value && (
          <DatePicker.ClearTrigger className="min-h-touch w-full cursor-pointer text-label underline">
            {clearLabel}
          </DatePicker.ClearTrigger>
        )}
      </DatePicker.Content>
    </DatePicker.Root>
  );
}

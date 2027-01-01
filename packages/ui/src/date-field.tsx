import { DatePicker, parseDate } from "@ark-ui/react/date-picker";
import { Portal } from "@ark-ui/react/portal";
import { cn } from "@kaget/utils/cn";
import { fieldVariants } from "./field-frame";
import { IconButton } from "./icon-button";
import { BackIcon, CalendarIcon } from "./icons";

const variants = {
  /** Sits inside a Card. */
  form: {
    label: fieldVariants.form.label,
    input: cn(fieldVariants.form.input, "pr-touch"),
    trigger: "w-touch",
  },
  /** Short and round, for the end of a header. Only screen readers get the label. */
  pill: {
    label: "sr-only",
    input:
      "h-touch w-full rounded-pill border-[1.5px] border-transparent bg-surface pr-[28px] pl-12 text-caption font-bold transition-colors duration-100 hover:border-control-off",
    trigger: "w-[30px]",
  },
};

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
  variant?: keyof typeof variants;
  /** `YYYY-MM-DD`, or empty for no date. */
  value: string;
  /** Only gets an empty text with `clearLabel`. */
  onValueChange: (value: string) => void;
  /** First and last date that can be picked, as `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** For optional dates: shows a button that removes the date. */
  clearLabel?: string;
};

const toText = (value: string) => {
  const [year, month, day] = value.split("-");
  return value && `${month}/${day}/${year}`;
};

/**
 * Picks one date from a calendar that opens over the page, or typed as MM/DD/YYYY. Takes every prop
 * of Ark UI's `DatePicker.Root`, but with dates as text.
 */
export function DateField({
  label,
  variant = "form",
  value,
  onValueChange,
  min,
  max,
  clearLabel,
  positioning,
  className,
  ...props
}: DateFieldProps) {
  const styles = variants[variant];

  return (
    <DatePicker.Root
      locale="en-US"
      openOnClick
      {...props}
      // Slides over the field on a phone too small for the calendar above or below it.
      positioning={{ overlap: true, ...positioning }}
      value={value ? [parseDate(value)] : []}
      onValueChange={(details) => {
        const next = details.value[0]?.toString() ?? "";
        if (next || clearLabel) onValueChange(next);
      }}
      min={min ? parseDate(min) : undefined}
      max={max ? parseDate(max) : undefined}
      className={cn("flex w-full flex-col gap-4", className)}
    >
      <DatePicker.Label className={styles.label}>{label}</DatePicker.Label>
      <DatePicker.Control className="relative">
        <DatePicker.Input
          // The calendar is easier on a phone than its keyboard. A real keyboard still works.
          inputMode="none"
          onBlur={(event) => {
            // Emptied, but this date is needed.
            if (!event.currentTarget.value && !clearLabel)
              event.currentTarget.value = toText(value);
          }}
          className={styles.input}
        />
        <DatePicker.Trigger
          className={cn(
            "absolute inset-y-0 right-0 flex cursor-pointer items-center justify-center rounded-input focus-visible:focus-ring",
            styles.trigger,
          )}
        >
          <CalendarIcon className="size-[14px]" />
        </DatePicker.Trigger>
      </DatePicker.Control>
      <Portal>
        <DatePicker.Positioner>
          <DatePicker.Content className="z-20 max-h-[calc(100dvh-16px)] w-[330px] max-w-[calc(100vw-16px)] overflow-y-auto overscroll-contain rounded-card border border-divider bg-surface p-10 shadow-hero outline-none">
            <DatePicker.View view="day">
              <DatePicker.Context>
                {(picker) => (
                  <>
                    <DatePicker.ViewControl className="flex items-center justify-between">
                      <DatePicker.PrevTrigger asChild>
                        <IconButton
                          label="Previous month"
                          className="disabled:bg-transparent disabled:opacity-45"
                        >
                          <BackIcon />
                        </IconButton>
                      </DatePicker.PrevTrigger>
                      <DatePicker.RangeText className="font-bold" />
                      <DatePicker.NextTrigger asChild>
                        <IconButton
                          label="Next month"
                          className="disabled:bg-transparent disabled:opacity-45"
                        >
                          <BackIcon className="rotate-180" />
                        </IconButton>
                      </DatePicker.NextTrigger>
                    </DatePicker.ViewControl>
                    <DatePicker.Table className="w-full table-fixed">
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
                                    "mx-auto flex h-touch max-w-touch cursor-pointer items-center justify-center rounded-pill text-label focus-visible:focus-ring",
                                    "hover:bg-ground data-disabled:cursor-not-allowed data-disabled:text-control-off data-outside-range:invisible",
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
              <DatePicker.ClearTrigger
                aria-label={clearLabel}
                className="min-h-touch w-full cursor-pointer text-label underline"
              >
                {clearLabel}
              </DatePicker.ClearTrigger>
            )}
          </DatePicker.Content>
        </DatePicker.Positioner>
      </Portal>
    </DatePicker.Root>
  );
}

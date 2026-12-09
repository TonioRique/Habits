import * as Popover from "@radix-ui/react-popover";
import type { RefObject } from "react";
import { type DateOnly, formatLongDate } from "../../lib/date";
import { DayHabitsList } from "./DayHabitsList";

type DayPopoverProps = {
  date: DateOnly | null;
  anchorRef: RefObject<SVGRectElement | null>;
  onClose: () => void;
};

/** Details of one day, anchored to its cell in the heatmap. */
export function DayPopover({ date, anchorRef, onClose }: DayPopoverProps) {
  const [weekDay, ...rest] = date ? formatLongDate(date).split(", ") : [];

  return (
    <Popover.Root open={date !== null} onOpenChange={(open) => !open && onClose()}>
      <Popover.Anchor virtualRef={anchorRef} />
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={8}
          collisionPadding={16}
          onCloseAutoFocus={(event) => {
            // Return focus to the day cell instead of the document body.
            event.preventDefault();
            anchorRef.current?.focus();
          }}
          className="relative z-10 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 rounded-2xl bg-zinc-900 p-6 shadow-xl ring-1 ring-zinc-800"
        >
          {date && (
            <>
              <header>
                <p className="font-semibold text-zinc-400">{weekDay}</p>
                <h2 className="text-2xl font-extrabold leading-tight">
                  {rest.join(", ")}
                </h2>
              </header>
              <DayHabitsList date={date} />
            </>
          )}
          <Popover.Close
            aria-label="Close"
            className="absolute right-4 top-4 rounded-md p-1 text-zinc-400 hover:text-white"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Popover.Close>
          <Popover.Arrow className="fill-zinc-900" width={16} height={8} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

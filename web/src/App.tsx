import { useRef, useState } from "react";
import { DayPopover } from "./components/day/DayPopover";
import { Header } from "./components/Header";
import { HeatmapLegend, SummaryHeatmap } from "./components/heatmap/SummaryHeatmap";
import { useSummary } from "./hooks/queries";
import { type DateOnly, today } from "@habits/shared";

export function App() {
  const summary = useSummary();
  const [selectedDate, setSelectedDate] = useState<DateOnly | null>(null);
  const anchorRef = useRef<SVGRectElement | null>(null);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <Header />

      <main className="flex flex-col gap-4">
        <h1 className="text-xl font-bold">Your progress</h1>

        {summary.isPending && <p className="text-zinc-400">Loading your progress…</p>}

        {summary.isError && (
          <div role="alert" className="flex items-center gap-4 text-red-400">
            <p>Could not load your progress. Is the API running?</p>
            <button
              type="button"
              onClick={() => summary.refetch()}
              className="rounded-md border border-red-400 px-3 py-1 text-sm"
            >
              Try again
            </button>
          </div>
        )}

        {summary.isSuccess && (
          <>
            <div className="overflow-x-auto pb-2">
              <SummaryHeatmap
                summary={summary.data}
                today={today()}
                selectedDate={selectedDate}
                onSelectDay={(date, element) => {
                  anchorRef.current = element;
                  setSelectedDate(date);
                }}
              />
            </div>
            <HeatmapLegend />
          </>
        )}
      </main>

      <DayPopover
        date={selectedDate}
        anchorRef={anchorRef}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  );
}

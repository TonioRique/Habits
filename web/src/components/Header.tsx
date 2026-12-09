import { NewHabitDialog } from "./habit-form/NewHabitDialog";

export function Header() {
  return (
    <header className="flex w-full flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img src="/favicon.svg" alt="" className="size-10" />
        <span className="text-3xl font-extrabold tracking-tight">habits</span>
      </div>
      <NewHabitDialog />
    </header>
  );
}

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { NewHabitForm } from "./NewHabitForm";

type NewHabitDialogProps = {
  onCreated?: () => void;
};

export function NewHabitDialog({ onCreated }: NewHabitDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="flex items-center gap-3 rounded-lg border border-violet-500 px-6 py-4 font-semibold transition-colors hover:border-violet-300">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-violet-500">
          <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" />
        </svg>
        New habit
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80" />
        <Dialog.Content className="fixed left-1/2 top-1/2 max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-zinc-900 p-8">
          <Dialog.Title className="mb-6 text-3xl font-extrabold leading-tight">
            Create habit
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            Name the habit and choose the days of the week it repeats on.
          </Dialog.Description>
          <NewHabitForm
            onCreated={() => {
              setOpen(false);
              onCreated?.();
            }}
          />
          <Dialog.Close
            aria-label="Close"
            className="absolute right-6 top-6 rounded-md p-1 text-zinc-400 hover:text-white"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

import { useEffect, type RefObject } from "react";

export const EXIT = 750; // ms, the longer of the two layers' exits

/**
 * Shows a dialog while `open`, with `data-open` driving its transitions, and closes it once the
 * exit has played. Not modal: that would also switch off the header, which has to keep working.
 */
export function useLayer(ref: RefObject<HTMLDialogElement | null>, open: boolean) {
  useEffect(() => {
    const dialog = ref.current!;
    if (open) {
      if (!dialog.open) dialog.show();
      dialog.focus({ preventScroll: true }); // not the first field: that raises a phone's keyboard
      void dialog.offsetWidth; // commit the closed state so the entrance can transition from it
      dialog.dataset.open = "";
      return;
    }
    delete dialog.dataset.open;
    const timer = setTimeout(() => dialog.close(), EXIT);
    return () => clearTimeout(timer);
  }, [ref, open]);
}

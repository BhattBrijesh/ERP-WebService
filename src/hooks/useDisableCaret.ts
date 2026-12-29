// hooks/useDisableCaret.ts
import { useEffect } from "react";

const isEditable = (el: EventTarget | null) => {
  const node = el as HTMLElement | null;
  return !!node?.closest?.(
    'input, textarea, select, [contenteditable="true"]'
  );
};

export function useDisableCaret() {
  useEffect(() => {
    // Block selection from starting on non-input areas
    const onSelectStart = (e: Event) => {
      if (!isEditable(e.target)) e.preventDefault();
    };

    // Block mouse down from placing the caret (text and around images)
    const onMouseDown = (e: MouseEvent) => {
      if (!isEditable(e.target)) e.preventDefault();
    };

    // Clear any selection/caret that still gets created
    const onSelectionChange = () => {
      const active = document.activeElement;
      if (active && isEditable(active)) return;
      window.getSelection()?.removeAllRanges();
    };

    document.addEventListener("selectstart", onSelectStart);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("selectionchange", onSelectionChange);

    return () => {
      document.removeEventListener("selectstart", onSelectStart);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("selectionchange", onSelectionChange);
    };
  }, []);
}
import { useRef, useId, useLayoutEffect } from "react";
import { X } from "lucide-react";
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  // Close before React removes the dialog so the browser restores focus.
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      onCancel={(e) => {
        // A file picker can also emit cancel. Keep the staged batch intact.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        close();
      }}
    >
      <button aria-label="Close" className="float-right" onClick={close}>
        <X />
      </button>
      <h2 id={heading}>{title}</h2>
      {children}
    </dialog>
  );
}

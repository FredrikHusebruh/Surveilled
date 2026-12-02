import { useEffect, useId, useRef } from "react";
import type { SyntheticEvent } from "react";
import { TRAINING } from "../game/copy.ts";
import { trainingOffer } from "../game/training.ts";
import { Button } from "./Button.tsx";

type Props = {
  level: number;
  numeral: string;
  onStart: () => void;
  /** Skip training, also on Escape. */
  onSkip: () => void;
};

/**
 * Offers a level's training before its orders, as a black enamel card over the dimmed desk, so it
 * can't be mistaken for the game's paper or for Start operation. A native modal dialog: it traps
 * focus and makes the desk inert. It lives only on the desk, never over a board (design rule 5),
 * and must be unmounted (which closes it) before anything else is shown.
 */
export function TrainingOffer({ level, numeral, onStart, onSkip }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const { title, text } = trainingOffer(level, numeral);

  useEffect(() => {
    const element = dialog.current;
    if (element === null) return;
    element.showModal();
    return () => element.close();
  }, []);

  // Escape skips; the parent unmounts the dialog rather than the browser closing it.
  const cancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onSkip();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={headingId}
      onCancel={cancel}
      className="m-auto w-[min(100%-32px,400px)] max-w-none border-[3px] border-slate bg-ink p-(--space-4) text-paper backdrop:bg-ink/70"
    >
      <div className="grid gap-(--space-3)">
        <span className="justify-self-start bg-paper px-1.5 py-0.5 text-[11px] leading-none font-bold tracking-[0.12em] text-ink uppercase">
          {TRAINING.tag}
        </span>
        <h2 id={headingId} className="font-stencil text-[28px] leading-none font-black uppercase">
          {title}
        </h2>
        <p className="text-[14px] leading-[1.5] text-paper/90">{text}</p>
        <div className="grid gap-(--space-2) pt-(--space-1)">
          <Button primary autoFocus onClick={onStart}>
            {TRAINING.start}
          </Button>
          <Button onClick={onSkip}>{TRAINING.skip}</Button>
        </div>
      </div>
    </dialog>
  );
}

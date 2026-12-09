import { useEffect, useId, useRef, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Panel } from "./FrontUI";
import { ButtonLink } from "./ButtonLink";

export function useScreenState() {
  const [params, setParams] = useSearchParams();
  const clear = () =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("estado");
        return next;
      },
      { replace: true },
    );
  return { state: params.get("estado"), clear };
}

export type FeedbackAction = [label: string, target: string | (() => void)];
export function Feedback({
  title,
  description,
  primary,
  secondary,
  error,
  children,
}: {
  title: string;
  description: string;
  primary: FeedbackAction;
  secondary?: FeedbackAction;
  error?: boolean;
  children?: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!error || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [error]);

  const content = (
    <Panel className="feedback-card">
      <div className={error ? "state-icon state-icon--error" : "state-icon"}>
        <img
          alt=""
          width="24"
          height="24"
          src={
            error ? "/assets/alert-triangle.svg" : "/assets/calendar-plus.svg"
          }
        />
      </div>
      <h2 id={titleId}>{title}</h2>
      <p id={descriptionId} className="muted">{description}</p>
      {children}
      <div className="state-actions">
        {[primary, secondary].map((action, i) => {
          if (!action) return null;
          const [label, target] = action;
          const variant = i ? "secondary" : "primary";
          return typeof target === "string" ? (
            <ButtonLink key={label} to={target} variant={variant}>
              {label}
            </ButtonLink>
          ) : (
            <Button
              key={label}
              type="button"
              onClick={target}
              variant={variant}
            >
              {label}
            </Button>
          );
        })}
      </div>
    </Panel>
  );

  if (!error) return content;

  return (
    <dialog
      ref={dialogRef}
      className="notice-dialog feedback-dialog"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        const [, target] = secondary ?? primary;
        if (typeof target === "string") navigate(target);
        else target();
      }}
    >
      {content}
    </dialog>
  );
}

import { useRef } from "react";
import { dayAfter, formatDate, today } from "../../app/demo";
import { Button, Field } from "../../components/FrontUI";

export function DateFilter({
  date,
  onChange,
  compact = false,
}: {
  date: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  function selectDate(value: string) {
    if (value) {
      onChange(value);
      dialog.current?.close();
    }
  }
  return (
    <>
      <Button
        className={compact ? "mobile-date-trigger" : ""}
        variant="secondary"
        onClick={() => dialog.current?.showModal()}
      >
        {compact ? (
          <>
            {date ? formatDate(date) : "Todas as datas"}{" "}
            <strong>Filtrar</strong>
          </>
        ) : (
          "Filtrar por data"
        )}
      </Button>
      <dialog
        className="notice-dialog date-dialog"
        ref={dialog}
        aria-labelledby="date-filter-title"
      >
        <h2 id="date-filter-title">Filtrar por data</h2>
        <p>Escolha um dia para consultar os atendimentos.</p>
        <div className="form-stack">
          <Button variant="secondary" onClick={() => selectDate(today())}>
            Hoje · {formatDate(today(), true)}
          </Button>
          <Button
            variant="secondary"
            onClick={() => selectDate(dayAfter(today(), -1))}
          >
            {formatDate(dayAfter(today(), -1))}
          </Button>
          <Field
            label="Outra data"
            type="date"
            value={date}
            onChange={(event) => selectDate(event.target.value)}
          />
          <Button variant="secondary" onClick={() => dialog.current?.close()}>
            Fechar filtros
          </Button>
        </div>
      </dialog>
    </>
  );
}

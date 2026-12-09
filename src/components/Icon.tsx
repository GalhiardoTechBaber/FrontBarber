type Props = {
  name: "house" | "calendar-plus" | "calendar-days" | "log-out" | "menu";
};

export function Icon({ name }: Props) {
  return (
    <img
      className="icon"
      src={`/assets/${name}.svg`}
      width="24"
      height="24"
      alt=""
      aria-hidden="true"
    />
  );
}

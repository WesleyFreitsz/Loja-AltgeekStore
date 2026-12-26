export default function LoadingLines() {
  return (
    <div className="shell py-10" role="status">
      <span className="sr-only">Carregando</span>
      <div aria-hidden="true" className="press-mark waiting h-14 w-2/3 max-w-md" />
      <div aria-hidden="true" className="card waiting mt-8 grid gap-5 p-5">
        {["w-full", "w-11/12", "w-full", "w-3/4"].map((width, index) => (
          <div key={index} className={`press-mark h-16 ${width}`} />
        ))}
      </div>
    </div>
  );
}

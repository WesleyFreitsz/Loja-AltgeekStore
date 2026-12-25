export default function LoadingLines() {
  return (
    <div className="shell grid gap-4 py-10" role="status">
      <span className="sr-only">Carregando</span>
      {["h-14 w-2/3", "h-20", "h-20", "h-20"].map((size, index) => (
        <div key={index} aria-hidden="true" className={`rounded-md border-2 border-line bg-white ${size}`} />
      ))}
    </div>
  );
}

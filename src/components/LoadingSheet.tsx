export default function LoadingSheet() {
  return (
    <div className="shell py-10" role="status">
      <span className="sr-only">Carregando</span>
      <div className="sheet" aria-hidden="true">
        <div className="sheet-grid">
          {["tile-big bg-hoodie", "bg-tee", "bg-accessory", "tile-wide bg-tee"].map((tile) => (
            <div key={tile} className={`tile opacity-50 ${tile}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

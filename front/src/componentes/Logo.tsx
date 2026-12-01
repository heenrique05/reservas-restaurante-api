// Logo do Império da Brasa, igual ao do layout feito no Figma:
// o monograma "IB" em dourado ao lado do nome IMPÉRIO.
export function Marca({ pequena = false }: { pequena?: boolean }) {
  return (
    <div className={`marca-completa ${pequena ? 'pequena' : ''}`}>
      <span className="marca-sigla" aria-hidden="true">
        IB
      </span>
      <div className="marca-texto">
        <p className="marca-nome">Império</p>
        <p className="marca-slogan">da Brasa · São Paulo</p>
      </div>
    </div>
  );
}

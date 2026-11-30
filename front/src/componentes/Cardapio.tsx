import { useState } from 'react';
import { CARDAPIO } from '../cardapio';

const real = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 });

export function Cardapio() {
  const [aberta, setAberta] = useState(CARDAPIO[0].id);
  const categoria = CARDAPIO.find((c) => c.id === aberta) ?? CARDAPIO[0];

  return (
    <section id="cardapio" className="cardapio" aria-labelledby="titulo-cardapio">
      <p className="etiqueta">Da brasa pra mesa</p>
      <h2 id="titulo-cardapio">Cardápio</h2>

      <div className="abas" role="tablist" aria-label="Categorias do cardápio">
        {CARDAPIO.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === aberta}
            className={`aba ${c.id === aberta ? 'ativa' : ''}`}
            onClick={() => setAberta(c.id)}
          >
            {c.nome}
          </button>
        ))}
      </div>

      {/* key muda junto com a aba: a lista remonta e os pratos entram de novo, um por um */}
      <ul className="pratos" key={categoria.id} role="tabpanel">
        {categoria.pratos.map((p, i) => (
          <li key={p.nome} className="prato" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="prato-linha">
              <span className="prato-nome">
                <strong>{p.nome}</strong>
                {p.assinatura && <span className="selo-casa">da casa</span>}
              </span>
              <span className="pontilhado" aria-hidden="true" />
              <span className="preco">{real(p.preco)}</span>
            </div>
            <p>{p.descricao}</p>
          </li>
        ))}
      </ul>

      <p className="cardapio-nota">Preços de exemplo. Serviço de 10% não incluso.</p>
    </section>
  );
}

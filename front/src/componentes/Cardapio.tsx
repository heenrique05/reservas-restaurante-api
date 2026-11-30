import { useState } from 'react';
import { CARDAPIO } from '../cardapio';

const real = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 });

export function Cardapio() {
  const [aberta, setAberta] = useState(CARDAPIO[0].id);
  const categoria = CARDAPIO.find((c) => c.id === aberta) ?? CARDAPIO[0];

  return (
    <section id="cardapio" className="cardapio" aria-labelledby="titulo-cardapio">
      <div className="secao-cabeca">
        <div className="secao-rotulo claro">
          <span>03</span>
          <p>Escolhas do mestre</p>
        </div>
        <h2 id="titulo-cardapio">
          O melhor corte.
          <br />
          <em>No ponto certo.</em>
        </h2>
        <p>Da churrasqueira para a mesa, sabores intensos e ingredientes com procedência.</p>
      </div>

      <div>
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
              <span className="prato-numero">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>
                  {p.nome}
                  {p.assinatura && <span className="selo-casa">da casa</span>}
                </h3>
                <p>{p.descricao}</p>
              </div>
              <span className="preco">{real(p.preco)}</span>
            </li>
          ))}
        </ul>

        <div className="cardapio-nota">
          <p>Preços de exemplo · serviço de 10% não incluso</p>
          <a href="#reserva">Reservar mesa</a>
        </div>
      </div>
    </section>
  );
}

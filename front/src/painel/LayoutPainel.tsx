import { NavLink, Outlet } from 'react-router-dom';
import { permissoes, useAuth } from '../auth';
import { Marca } from '../componentes/Logo';

export function LayoutPainel() {
  const { usuario, sair } = useAuth();
  if (!usuario) return null;
  const { veTudo, soLeitura } = permissoes(usuario);
  const selo = { dono: 'Dono', funcionario: 'Equipe', visitante: 'Demonstração' }[usuario.papel];

  return (
    <div className="painel">
      <header className="painel-topo">
        <div>
          <Marca pequena />
          <p className="quem">
            {usuario.nome} <span className="selo">{selo}</span>
          </p>
        </div>
        <nav className="menu">
          <NavLink to="/painel" end>
            Reservas
          </NavLink>
          <NavLink to="/painel/fila">Lista de espera</NavLink>
          <NavLink to="/painel/mesas">Mesas</NavLink>
          {veTudo && <NavLink to="/painel/relatorio">Relatório</NavLink>}
          {veTudo && <NavLink to="/painel/equipe">Equipe</NavLink>}
        </nav>
        <button type="button" className="botao secundario pequeno" onClick={sair}>
          Sair
        </button>
      </header>

      {soLeitura && (
        <p className="faixa-demo">
          Modo demonstração: dá pra ver tudo, mas não dá pra alterar nada. Os contatos dos clientes ficam escondidos.
        </p>
      )}

      <main className="painel-miolo">
        <Outlet />
      </main>
    </div>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import { permissoes, useAuth } from './auth';
import { Reservar } from './paginas/Reservar';
import { Entrar } from './painel/Entrar';
import { Equipe } from './painel/Equipe';
import { FilaDoDia } from './painel/FilaDoDia';
import { LayoutPainel } from './painel/LayoutPainel';
import { MesasDoSalao } from './painel/MesasDoSalao';
import { RelatorioDoMes } from './painel/RelatorioDoMes';
import { ReservasDoDia } from './painel/ReservasDoDia';

export default function App() {
  const { usuario } = useAuth();
  const { veTudo } = permissoes(usuario);

  return (
    <Routes>
      <Route path="/" element={<Reservar />} />
      <Route path="/painel/entrar" element={usuario ? <Navigate to="/painel" replace /> : <Entrar />} />

      <Route path="/painel" element={usuario ? <LayoutPainel /> : <Navigate to="/painel/entrar" replace />}>
        <Route index element={<ReservasDoDia />} />
        <Route path="fila" element={<FilaDoDia />} />
        <Route path="mesas" element={<MesasDoSalao />} />
        <Route path="relatorio" element={veTudo ? <RelatorioDoMes /> : <Navigate to="/painel" replace />} />
        <Route path="equipe" element={veTudo ? <Equipe /> : <Navigate to="/painel" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

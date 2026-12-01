import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ErroApi } from '../api';
import { Cardapio } from '../componentes/Cardapio';
import { Confirmacao } from '../componentes/Confirmacao';
import { EscolhaDia } from '../componentes/EscolhaDia';
import { FormularioCliente } from '../componentes/FormularioCliente';
import { GradeHorarios } from '../componentes/GradeHorarios';
import { Emblema, Logo, Marca } from '../componentes/Logo';
import fotoImperio from '../assets/imperio-brasa.webp';
import {
  dataHoraIso,
  diaPorExtenso,
  hojeEmBrasilia,
  jaPassou,
  todosOsHorarios,
} from '../horarios';
import type { DadosCliente, Horario, Resultado } from '../tipos';

// Dia e pessoas -> horário -> dados -> confirmação.
export function Reservar() {
  const [dia, setDia] = useState(hojeEmBrasilia());
  const [pessoas, setPessoas] = useState(2);
  const [horarios, setHorarios] = useState<Horario[] | null>(null);
  const [escolhido, setEscolhido] = useState<Horario | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [modoFogo, setModoFogo] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const formularioRef = useRef<HTMLDivElement>(null);
  const reservaRef = useRef<HTMLElement>(null);

  // A API só devolve os horários livres; o resto da grade é lotado.
  async function buscarHorarios(diaBusca = dia, pessoasBusca = pessoas) {
    setCarregando(true);
    setErro('');
    setEscolhido(null);
    try {
      const { dados } = await api.horariosLivres(diaBusca, pessoasBusca);
      const livres = new Set(dados.map((h) => h.horario));
      setHorarios(
        todosOsHorarios()
          .filter((h) => !jaPassou(diaBusca, h))
          .map((h) => ({ horario: h, livre: livres.has(h) })),
      );
    } catch (e) {
      setHorarios(null);
      setErro(e instanceof Error ? e.message : 'Algo deu errado');
    } finally {
      setCarregando(false);
    }
  }

  function escolher(horario: Horario) {
    setEscolhido(horario);
    setErro('');
    setTimeout(
      () =>
        formularioRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        }),
      50,
    );
  }

  async function enviar(dados: DadosCliente) {
    if (!escolhido) return;
    setEnviando(true);
    setErro('');
    const dataHora = dataHoraIso(dia, escolhido.horario);
    try {
      if (escolhido.livre) {
        const { dados: reserva, mensagem } = await api.reservar(
          dados,
          pessoas,
          dataHora,
        );
        setResultado({ tipo: 'reserva', reserva, mensagem });
      } else {
        const { dados: entrada, mensagem } = await api.entrarNaFila(
          dados,
          pessoas,
          dataHora,
        );
        setResultado({ tipo: 'espera', entrada, mensagem });
      }
      reservaRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : 'Algo deu errado';
      // 409: alguém pegou a última mesa enquanto a pessoa preenchia.
      if (e instanceof ErroApi && e.status === 409) await buscarHorarios();
      setErro(mensagem);
    } finally {
      setEnviando(false);
    }
  }

  function recomecar() {
    setResultado(null);
    setEscolhido(null);
    setHorarios(null);
    setErro('');
  }

  const fecharMenu = () => setMenuAberto(false);

  return (
    <div className={`site ${modoFogo ? 'modo-fogo' : ''}`}>
      <section className="hero" id="inicio">
        <div className="brasas" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <i key={i} />
          ))}
        </div>
        <img className="hero-foto" src={fotoImperio} alt="Salão do Império da Brasa iluminado pelo fogo da churrasqueira" />
        <div className="hero-sombra" aria-hidden="true" />

        <header className="hero-barra">
          <a href="#inicio" className="marca-link" aria-label="Império da Brasa, início">
            <Marca pequena />
          </a>
          <nav className={`hero-nav ${menuAberto ? 'aberto' : ''}`} aria-label="Navegação principal">
            <a href="#ritual" onClick={fecharMenu}>
              O ritual
            </a>
            <a href="#cardapio" onClick={fecharMenu}>
              Cardápio
            </a>
            <a href="#casa" onClick={fecharMenu}>
              A casa
            </a>
            <Link to="/painel" onClick={fecharMenu}>
              Área do restaurante
            </Link>
            <a href="#reserva" className="hero-nav-reservar" onClick={fecharMenu}>
              Reservar mesa
            </a>
          </nav>
          <button
            type="button"
            className="menu-botao"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-expanded={menuAberto}
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          >
            <span />
            <span />
          </button>
        </header>

        <div className="hero-conteudo">
          <p className="sobrescrito">Carne · fogo · tempo</p>
          <h1>
            O fogo tem
            <br />
            <em>seu império.</em>
          </h1>
          <p className="hero-texto">
            Cortes selecionados, brasa viva e uma noite que começa no primeiro estalo do carvão. Reserve sua mesa em
            poucos cliques.
          </p>
          <div className="hero-acoes">
            <a href="#reserva" className="botao-cheio">
              <span>Reservar mesa</span>
              <Seta />
            </a>
            <button type="button" className="link-seta" onClick={() => setModoFogo(!modoFogo)}>
              <span>{modoFogo ? 'A brasa está viva' : 'Acenda a experiência'}</span>
              <Seta />
            </button>
          </div>
        </div>

        <div className="hero-rodape">
          <span>Carapicuíba · SP</span>
          <a href="#ritual" className="hero-explorar">
            <i aria-hidden="true" />
            <span>Explore</span>
          </a>
          <span>Todos os dias · 11h à 1h</span>
        </div>
      </section>

      <div className="faixa-fogo" aria-hidden="true">
        <div>
          {[0, 1].map((n) => (
            <span key={n}>
              <b>Brasa viva</b>
              <i>✦</i>
              <b>Cortes nobres</b>
              <i>✦</i>
              <b>Fumaça &amp; tempo</b>
              <i>✦</i>
              <b>Reserve sua mesa</b>
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <section className="manifesto" id="ritual">
        <div className="secao-rotulo">
          <span>01</span>
          <p>O ritual</p>
        </div>
        <div>
          <p className="frase-pequena">Do carvão nasce o sabor.</p>
          <h2>
            Aqui, o tempo
            <br />
            <em>alimenta o fogo.</em>
          </h2>
          <p className="texto-corrido">
            Respeitamos cada corte, cada chama e cada minuto. Nossa churrasqueira transforma ingredientes brasileiros em
            uma experiência intensa, servida sem pressa e com personalidade.
          </p>
          <a className="link-seta escuro" href="#reserva">
            <span>Garanta sua mesa</span>
            <Seta />
          </a>
        </div>
        <div className="orbita" aria-hidden="true">
          <Emblema className="orbita-chama" />
        </div>
      </section>

      <section className="secao-reserva" id="reserva" ref={reservaRef}>
        <div className="secao-cabeca">
          <div className="secao-rotulo claro">
            <span>02</span>
            <p>Reservas</p>
          </div>
          <h2>
            Sua mesa.
            <br />
            <em>Nossa brasa.</em>
          </h2>
          <p>
            Escolha o dia e quantas pessoas vêm. Mostramos na hora os horários livres e, se lotar, você entra na lista
            de espera. Cada reserva garante a mesa por 2h30.
          </p>
        </div>

        <main className="fluxo-reserva">
        {resultado ? (
            <Confirmacao resultado={resultado} onNova={recomecar} />
          ) : (
            <>
              <EscolhaDia
                dia={dia}
                pessoas={pessoas}
                carregando={carregando}
                onMudarDia={(novo) => {
                  setDia(novo);
                  setHorarios(null);
                }}
                onMudarPessoas={(novo) => {
                  setPessoas(novo);
                  setHorarios(null);
                }}
                onBuscar={() => buscarHorarios()}
              />

              {erro && !escolhido && <p className="erros">{erro}</p>}

              {horarios && (
                <GradeHorarios
                  horarios={horarios}
                  escolhido={escolhido?.horario ?? null}
                  onEscolher={escolher}
                />
              )}

              {escolhido && (
                <div ref={formularioRef}>
                  <FormularioCliente
                    key={escolhido.horario}
                    descricao={`${diaPorExtenso(dia)}, às ${escolhido.horario} · ${pessoas} ${pessoas === 1 ? 'pessoa' : 'pessoas'}`}
                    listaDeEspera={!escolhido.livre}
                    enviando={enviando}
                    erro={erro}
                    onEnviar={enviar}
                    onVoltar={() => setEscolhido(null)}
                  />
                </div>
              )}
            </>
          )}
          </main>
      </section>

      <Cardapio />

      <section className="historia" id="casa">
        <div className="historia-foto" role="img" aria-label="A churrasqueira do Império da Brasa" />
        <div className="historia-conteudo">
          <div className="secao-rotulo">
            <span>04</span>
            <p>A casa</p>
          </div>
          <p className="citacao">“O fogo não aceita atalhos. É preciso escutar, esperar e servir.”</p>
          <span className="assinatura">Caio Ferraz, mestre churrasqueiro</span>
          <a href="#reserva" className="botao-escuro">
            <span>Reserve sua noite</span>
            <Seta />
          </a>
        </div>
      </section>

      <footer className="rodape-site">
        <a className="marca-link rodape-marca" href="#inicio" aria-label="Império da Brasa, início">
          <Logo className="logo-rodape" />
        </a>
        <p>Onde há fogo, há história.</p>
        <div className="rodape-meta">
          <span>Todos os dias · 11h à 1h</span>
          <Link to="/painel">Área do restaurante</Link>
          <span>Projeto de portfólio · Henrique</span>
        </div>
      </footer>
    </div>
  );
}

function Seta() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="seta">
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

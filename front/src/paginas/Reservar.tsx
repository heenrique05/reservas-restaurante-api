import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, ErroApi } from "../api";
import { Cardapio } from "../componentes/Cardapio";
import { Confirmacao } from "../componentes/Confirmacao";
import { EscolhaDia } from "../componentes/EscolhaDia";
import { FormularioCliente } from "../componentes/FormularioCliente";
import { GradeHorarios } from "../componentes/GradeHorarios";
import { Fagulhas } from "../componentes/Efeitos";
import { Marca } from "../componentes/Logo";
import fotoSalao from "../assets/salao-imperio.webp";
import {
  dataHoraIso,
  diaPorExtenso,
  hojeEmBrasilia,
  jaPassou,
  todosOsHorarios,
} from "../horarios";
import type { DadosCliente, Horario, Resultado } from "../tipos";

// Dia e pessoas -> horário -> dados -> confirmação.
export function Reservar() {
  const [dia, setDia] = useState(hojeEmBrasilia());
  const [pessoas, setPessoas] = useState(2);
  const [horarios, setHorarios] = useState<Horario[] | null>(null);
  const [escolhido, setEscolhido] = useState<Horario | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const formularioRef = useRef<HTMLDivElement>(null);
  const reservaRef = useRef<HTMLElement>(null);

  // A API só devolve os horários livres; o resto da grade é lotado.
  async function buscarHorarios(diaBusca = dia, pessoasBusca = pessoas) {
    setCarregando(true);
    setErro("");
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
      setErro(e instanceof Error ? e.message : "Algo deu errado");
    } finally {
      setCarregando(false);
    }
  }

  function escolher(horario: Horario) {
    setEscolhido(horario);
    setErro("");
    setTimeout(
      () =>
        formularioRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      50,
    );
  }

  async function enviar(dados: DadosCliente) {
    if (!escolhido) return;
    setEnviando(true);
    setErro("");
    const dataHora = dataHoraIso(dia, escolhido.horario);
    try {
      if (escolhido.livre) {
        const { dados: reserva, mensagem } = await api.reservar(
          dados,
          pessoas,
          dataHora,
        );
        setResultado({ tipo: "reserva", reserva, mensagem });
      } else {
        const { dados: entrada, mensagem } = await api.entrarNaFila(
          dados,
          pessoas,
          dataHora,
        );
        setResultado({ tipo: "espera", entrada, mensagem });
      }
      reservaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : "Algo deu errado";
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
    setErro("");
  }

  return (
    <>
      <section className="hero">
        <img
          className="hero-foto"
          src={fotoSalao}
          alt="Salão do Império da Brasa à noite, com mesas postas à luz de velas"
        />
        <div className="hero-sombra" aria-hidden="true" />
        <Fagulhas />

        <header className="hero-barra">
          <Marca pequena />
          <nav className="hero-nav">
            <a href="#cardapio">Cardápio</a>
            <Link to="/painel">Área do restaurante</Link>
            <a href="#reserva" className="hero-nav-reservar">
              Reservar mesa
            </a>
          </nav>
        </header>

        <div className="hero-conteudo">
          <p className="hero-sobrescrito">Churrascaria · cozinha de fogo</p>
          <h1>
            Reserve sua mesa,
            <br />
            <em>nós cuidamos do fogo.</em>
          </h1>
          <p className="hero-texto">
            Cortes na brasa, mesa posta à luz de velas e a churrasqueira acesa a
            noite toda. Cada reserva garante a mesa por 2h30.
          </p>
          <div className="hero-acoes">
            <a href="#reserva" className="botao">
              Escolher dia e horário
            </a>
            <a href="#cardapio" className="hero-link">
              Ver o cardápio <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="hero-rodape">
          <span>Carapicuíba · SP</span>
          <a href="#reserva" className="hero-explorar">
            Explore <i aria-hidden="true" />
          </a>
          <span>Todos os dias · 11h à 1h</span>
        </div>
      </section>

      <div className="pagina">
        <main id="reserva" ref={reservaRef}>
          {!resultado && (
            <div className="reserva-titulo">
              <p className="etiqueta">Sua reserva</p>
              <h2>Escolha o dia e o horário</h2>
            </div>
          )}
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
                    descricao={`${diaPorExtenso(dia)}, às ${escolhido.horario} · ${pessoas} ${pessoas === 1 ? "pessoa" : "pessoas"}`}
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

        <Cardapio />

        <footer className="rodape">
          Projeto de portfólio · Henrique · React + API Node/Express ·{" "}
          <Link to="/painel">Área do restaurante</Link>
        </footer>
      </div>
    </>
  );
}

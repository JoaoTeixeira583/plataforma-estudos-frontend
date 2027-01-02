import {useState, useEffect} from "react";
import {listarPerguntasPorMateria} from "../services/perguntaService";
import {criarPergunta} from "../services/perguntaService";
import {atualizarPergunta} from "../services/perguntaService";
import {deletarPergunta} from "../services/perguntaService";
import  GerarPerguntas  from "./GerarPerguntas";
import {responderPergunta} from "../services/respostaService"
import { listarRespostasPorMateria } from "../services/respostaService";
import { listarAnotacoesPorMateria } from "../services/anotacaoService";

function Perguntas({ materiaSelecionada, onVoltar }) {

    const [perguntas, setPerguntas] = useState([]);
    const [enunciado, setEnunciado] = useState('');
    const [nivel, setNivel] = useState('');
    const [tipo, setTipo] = useState('');
    const [respostaEsperada, setRespostaEsperada] = useState('');
    const [anotacaoId, setAnotacaoId] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [anotacoes, setAnotacoes] = useState([]);
    const [perguntaEmEdicao, setPerguntaEmEdicao] = useState(null);
    const [mensagemEdicao, setMensagemEdicao] = useState('');
    const [mensagemExclusao, setMensagemExclusao] = useState('');
    const [mostrarGerarPerguntas,setMostrarGerarPerguntas] = useState(false);
    const [perguntaRespondendo,setPerguntaRespondendo] = useState(null);
    const [conteudoResposta,setConteudoResposta] = useState('');
    const [mensagemResposta,setMensagemResposta] = useState('');
    const [enviandoResposta,setEnviandoResposta] = useState(false);
    const [respostas,setRespostas] = useState([]);

    // busca a pergunta da matéria selecionada
    useEffect(() => {
        const token = localStorage.getItem('token');

        if (materiaSelecionada && token && !mostrarGerarPerguntas) {
            listarPerguntasPorMateria(materiaSelecionada.id,token)
                .then((data) => setPerguntas(data))
                .catch((error) => console.error('Erro ao carregar perguntas:', error));
        }
    }, [materiaSelecionada,mostrarGerarPerguntas]);

    // busca as anotações da matéria selecionada
    useEffect(() => {
        const token = localStorage.getItem('token');

        if (materiaSelecionada && token) {
            listarAnotacoesPorMateria(materiaSelecionada.id, token)
                .then((data) => setAnotacoes(data))
                .catch((error) => console.error('Erro ao carregar anotações:', error));
        }
    }, [materiaSelecionada]);

    // buscar resposta da matéria selecioanada
    useEffect(() => {
        const token = localStorage.getItem('token');

        if(materiaSelecionada && token){
           listarRespostasPorMateria(materiaSelecionada.id,token)
           .then((data) => setRespostas(data))
           .catch((error) => console.error('Erro ao carregar resposta:', error))
        }
    },[materiaSelecionada])

    async function enviarFormularioPergunta(event) {
        event.preventDefault();
        setMensagem('');

        const token = localStorage.getItem('token');

        if(!token) {
            setMensagem('Você precisa estar logado para cadastrar perguntas.');
            return;
        }

        const perguntaData = {
            enunciado,
            nivel,
            tipo,
            respostaEsperada,
            anotacaoId: Number(anotacaoId),
        };

        try {
            const novaPergunta = await criarPergunta(token,perguntaData);
            setPerguntas([...perguntas, novaPergunta]);
            setEnunciado('');
            setNivel('');
            setTipo('');
            setRespostaEsperada('');
            setAnotacaoId('');
            setMensagem('Pergunta cadastrada com sucesso!');
        } catch (error) {
            console.error('Erro ao cadastrar pergunta:', error);
            setMensagem('Erro ao cadastrar pergunta.');
        }
    }

    async function enviarFormularioEdicaoPergunta(event) {
        event.preventDefault();
        setMensagemEdicao('');

        const token = localStorage.getItem('token');

        if(!token) {
            setMensagemEdicao('Você precisa estar logado para editar perguntas.');
            return;
        }
        if(!perguntaEmEdicao) {
            setMensagemEdicao('Nenhuma pergunta selecionada para edição.');
            return;
        }

        const perguntaData = {
            enunciado: perguntaEmEdicao.enunciado,
            nivel: perguntaEmEdicao.nivel,
            tipo: perguntaEmEdicao.tipo,
            respostaEsperada: perguntaEmEdicao.respostaEsperada,
        };

        try{
            const perguntaAtualizada = await atualizarPergunta(token, perguntaEmEdicao.id, perguntaData);
            setPerguntas(perguntas.map((pergunta) =>
                pergunta.id === perguntaAtualizada.id ? perguntaAtualizada : pergunta
            ));
            setPerguntaEmEdicao(null);
            setMensagemEdicao('Pergunta atualizada com sucesso!');

        } catch (error) {
            console.error('Erro ao atualizar pergunta:', error);
            setMensagemEdicao('Erro ao atualizar pergunta.');
        }
    }

    async function handleExcluirPergunta(perguntaId) {
        const confirmar = window.confirm("Tem certeza que deseja excluir pergunta?");

        if(!confirmar){
           return;
        }

        setMensagem('');
        setMensagemEdicao('');
        setMensagemExclusao('');

        const token = localStorage.getItem('token');

        if(!token){
            setMensagemExclusao('Usuário não autenticado. Faça login novamente.');
            return;
        }
        
        try {
            await deletarPergunta(token,perguntaId)
            setPerguntas(perguntas.filter(pergunta => pergunta.id !== perguntaId))
            setMensagemExclusao('Pergunta excluída com sucesso!')
        } catch (error) {
            setMensagemExclusao('Erro ao excluir pergunta: ' + error.message)
        }
    }

    if(mostrarGerarPerguntas){
       return(
        <GerarPerguntas
          materiaSelecionada={materiaSelecionada}
          onVoltar={() => setMostrarGerarPerguntas(false)}
        />
       ) 
    }

    async function enviarFormularioResposta(event) {
        event.preventDefault();
        setMensagemResposta('');

        const token = localStorage.getItem('token');

        if(!token){
           setMensagemResposta('Você precisa estar logado para responder perguntas');
           return;
        }
        if(!perguntaRespondendo){
            setMensagemResposta('Selecione uma pergunta antes de enviar sua resposta');
            return;
        }

        setEnviandoResposta(true);

        try {
            const resultado = await responderPergunta(token,perguntaRespondendo.id,conteudoResposta)
            setRespostas((listaAnterior) => [...listaAnterior, resultado]);
        } catch {
            setMensagemResposta('Não foi possível enviar ou corrigir sua resposta. Tente novamente');
        } finally{
            // finally serve que volte para false mesmo se aconteça nos dois casos
            setEnviandoResposta(false);
        }
    }

    return(
       <main className="dashboard-shell questions-shell">
        <div className="dashboard-container questions-container">
            <header className="questions-topbar">
                <span className="questions-brand">estuda<span>.</span></span>
                <button className="questions-back" onClick={onVoltar}>Voltar</button>
            </header>
            <section className="questions-content" aria-labelledby="questions-title">
                <h1 id="questions-title">Perguntas de {materiaSelecionada.nome}</h1>
                
                <button type="button" onClick={()=> setMostrarGerarPerguntas(true)}>
                    Gerar perguntas com IA
                </button>

                <form onSubmit={enviarFormularioPergunta}>
                    <label htmlFor="enunciado"> Enunciado </label>
                    <textarea
                        id="enunciado"
                        value={enunciado}
                        onChange={(e) => setEnunciado(e.target.value)}
                        required
                    >
                    </textarea>
                <label htmlFor="nivel"> Nível </label>
                    <select
                        id="nivel"
                        value={nivel}
                        onChange={(e) => setNivel(e.target.value)}
                        required
                    >
                        <option value="">Selecione o nível</option>
                        <option value="FACIL">Fácil</option>
                        <option value="MEDIO">Médio</option>
                        <option value="DIFICIL">Difícil</option>
                    </select>
                <label htmlFor="tipo"> Tipo </label>
                    <select
                        id="tipo"
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value)}
                        required
                    >
                        <option value="">Selecione o tipo</option>
                        <option value="ABERTA">Aberta</option>
                        <option value="MULTIPLA_ESCOLHA">Múltipla Escolha</option>
                    </select>

                <label htmlFor="resposta-esperada"> Resposta Esperada </label>
                    <textarea
                    id="resposta-esperada"
                    value={respostaEsperada}
                    onChange={(e) => setRespostaEsperada(e.target.value)}
                    required
                    ></textarea>

                <label htmlFor="anotacao"> Anotação </label>
                    <select
                        id="anotacao"
                        value={anotacaoId}
                        onChange={(e) => setAnotacaoId(e.target.value)}
                        required
                    >
                        <option value="">Selecione uma anotação</option>
                        {anotacoes.map((anotacao) => (
                            <option key={anotacao.id} value={anotacao.id}>
                                {anotacao.titulo}
                            </option>
                        ))}
                    </select>

                    <button type="submit">
                            Cadastrar Pergunta
                    </button>

                </form>

                {mensagem && (
                    <p role="status">
                      {mensagem}
                    </p>
                )}

                {mensagemEdicao && (
                    <p role="status">
                       {mensagemEdicao}
                    </p>
                )}

                {mensagemExclusao && (
                    <p role="status">
                       {mensagemExclusao}
                    </p>
                )}

                {mensagemResposta && (
                    <p role="status">
                       {mensagemResposta}
                    </p>
                )}

                {perguntas.length > 0 ? (
                    <ul className="dashboard-question-list">
                        {perguntas.map((pergunta) => (
                            <li className="dashboard-question-card" key={pergunta.id}>
                                <h2>{pergunta.enunciado}</h2>
                                <div className="dashboard-question-meta">
                                    <p>{pergunta.nivel}</p>
                                    <p>{pergunta.tipo}</p>
                                </div>

                                <button type="button" onClick={() => {
                                    setPerguntaEmEdicao(pergunta);
                                    setMensagemEdicao('');
                                }}>
                                    Editar
                                </button>

                                <button type="button" onClick ={() => handleExcluirPergunta(pergunta.id)}>
                                    Deletar
                                </button>

                                <button type="button" onClick={() => {setPerguntaRespondendo(pergunta); setConteudoResposta(''); setMensagemResposta('')}}>
                                             Responder
                                </button>

                                {perguntaEmEdicao?.id === pergunta.id && (
                                    <form onSubmit={enviarFormularioEdicaoPergunta}>
                                        <label htmlFor="enunciado-edicao"> Enunciado </label>
                                        <textarea
                                            id="enunciado-edicao"
                                            value={perguntaEmEdicao.enunciado}
                                            onChange={(e) => setPerguntaEmEdicao({...perguntaEmEdicao, enunciado: e.target.value})}
                                            required
                                        ></textarea>

                                        <label htmlFor="nivel-edicao"> Nível </label>
                                        <select
                                            id="nivel-edicao"
                                            value={perguntaEmEdicao.nivel}
                                            onChange={(e) => setPerguntaEmEdicao({...perguntaEmEdicao, nivel: e.target.value})}
                                            required
                                        >
                                            <option value="">Selecione o nível</option>
                                            <option value="FACIL">Fácil</option>
                                            <option value="MEDIO">Médio</option>
                                            <option value="DIFICIL">Difícil</option>
                                        </select>

                                        <label htmlFor="tipo-edicao"> Tipo </label>
                                        <select
                                            id="tipo-edicao"
                                            value={perguntaEmEdicao.tipo}
                                            onChange={(e) => setPerguntaEmEdicao({...perguntaEmEdicao, tipo: e.target.value})}
                                            required
                                        >
                                            <option value="">Selecione o tipo</option>
                                            <option value="ABERTA">Aberta</option>
                                            <option value="MULTIPLA_ESCOLHA">Múltipla Escolha</option>
                                        </select>

                                        <label htmlFor="resposta-esperada-edicao"> Resposta Esperada </label>
                                        <textarea
                                            id="resposta-esperada-edicao"
                                            value={perguntaEmEdicao.respostaEsperada}
                                            onChange={(e) => setPerguntaEmEdicao({...perguntaEmEdicao, respostaEsperada: e.target.value})}
                                            required
                                        ></textarea>

                                        <button type="submit">
                                            Salvar Alterações
                                        </button>

                                        <button type ="button" onClick={() => {setPerguntaEmEdicao(null); setMensagemEdicao('')}}>
                                            Cancelar
                                        </button>
                                           </form>
                                         )}

                                    {perguntaRespondendo?.id === pergunta.id &&(
                                        <form onSubmit={enviarFormularioResposta}>
                                            <label htmlFor="respostas">Sua resposta</label>
                                            <textarea
                                            id="respostas"
                                            value={conteudoResposta}
                                            onChange={e=>setConteudoResposta(e.target.value)}
                                            required
                                            >
                                            </textarea>

                                            <button type="submit" disabled={enviandoResposta}>
                                                {enviandoResposta ? 'Corrigindo resposta...' : 'Enviar resposta'}
                                            </button>
                                        </form>
                                    )}
                                    
                                    <section>
                                        <h3>Histórico de respostas</h3>
                                        {/* junta filter com map */}

                                        {respostas.some((resposta =>{
                                            return resposta.perguntaId === pergunta.id
                                        })) ? (
                                        <ul>
                                        {respostas.filter((resposta) => resposta.perguntaId === pergunta.id)
                                        .map((resposta)=>(

                                           <li key={resposta.id}>
                                             <div>
                                              <p>{resposta.conteudo}</p>
                                              <p>{resposta.nota}</p>
                                              <p>{resposta.feedbackIa}</p>
                                              <p>{resposta.respondidaEm}</p>
                                            </div>
                                          </li> 
                                        ))}
                                        </ul> 
                                        ) : 
                                        <p>Esta pergunta ainda não foi respondida.</p>
                                    }
                                    </section>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="questions-empty">Nenhuma pergunta encontrada para esta matéria.</p>
                )}
            </section>
        </div>
       </main>
    )
}

export default Perguntas;
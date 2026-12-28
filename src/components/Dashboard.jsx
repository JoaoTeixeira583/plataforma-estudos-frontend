
import { useState,useEffect } from 'react';
import { listarMinhasMaterias } from "../services/materiaService";
import { criarMateria } from "../services/materiaService";
import './Dashboard.css';
import {listarAnotacoesPorMateria} from "../services/anotacaoService";
import {criarAnotacao} from "../services/anotacaoService";
import {atualizarAnotacao} from "../services/anotacaoService";
import {excluirAnotacao} from "../services/anotacaoService";
import Perguntas from './Perguntas';

function Dashboard() {

   const [materias, setMaterias] = useState([]);
   const [nome,setNome] = useState('');
   const [mensagem,setMensagem] = useState('');
   const [materiaSelecionada, setMateriaSelecionada] = useState(null);
   const [anotacoes, setAnotacoes] = useState([]);
   const [titulo, setTitulo] = useState('');
   const [conteudo, setConteudo] = useState('');
   const [mensagemAnotacao, setMensagemAnotacao] = useState('');
   const [anotacaoEmEdicao, setAnotacaoEmEdicao] = useState(null);
   const [mensagemEdicao, setMensagemEdicao] = useState('');
   const [mensagemExclusao, setMensagemExclusao] = useState('');
   const [mostrarPerguntas, setMostrarPerguntas] = useState(false);

   // serve para executar uma ação depois que o react mostra a tela
   useEffect(() => {
    const token = localStorage.getItem('token');
    if(token) {
        listarMinhasMaterias(token)
        // roda se a busca deu certo, e devolve os dados da API
            .then((dados) => {
                setMaterias(dados);
            })
            // roda se a busca deu errado, e devolve o erro
            .catch((error) => {
                console.error('Erro ao carregar matérias:', error);
            });
    }
    // para evitar que o useEffect seja chamado novamente, passamos um array vazio como segundo argumento
   },[]);

   // busca as anotações da matéria selecionada sempre que a matéria selecionada mudar
   useEffect(() => {
    setAnotacoes([]); // Limpa as anotações quando a matéria selecionada muda
    // pega o token salvo após o login
    const token = localStorage.getItem('token');
    if (materiaSelecionada && token) {
        listarAnotacoesPorMateria(materiaSelecionada.id, token)
            .then((dados) => {
                setAnotacoes(dados);
            })
            .catch((error) => {
                console.error('Erro ao carregar anotações:', error);
            });
    }
   }, [materiaSelecionada]);

   // função para para enviar um formulario para criar uma nova matéria
   async function enviarFormulario(event) {
    event.preventDefault();
    setMensagem(""); // Limpa a mensagem antes de tentar criar a matéria
    const token = localStorage.getItem('token');

    if(token) {
        try {
            const novaMateria = await criarMateria(token, nome);
            setMaterias([...materias, novaMateria]);
            setNome(''); // Limpa o campo de nome após criar a matéria
            setMensagem('Matéria criada com sucesso!');
        } catch (error) {
            setMensagem('Erro ao criar matéria:' + error.message);
        }
     } else {
        setMensagem('Usuário não autenticado. Faça login novamente.');
     }
   }

   async function enviarFormularioAnotacao(enviarFormularioEvent) {
    enviarFormularioEvent.preventDefault();
    setMensagemAnotacao("");
    const token = localStorage.getItem('token');
     
    if(!token) {
        setMensagemAnotacao('Usuário não autenticado. Faça login novamente.');
        return;
    }
    if(!materiaSelecionada) {
        setMensagemAnotacao('Selecione uma matéria antes de criar a anotação.');
        return;
    }
    try {
            const novaAnotacao = await criarAnotacao(token, materiaSelecionada.id, titulo, conteudo);
            setAnotacoes([...anotacoes, novaAnotacao]);
            setTitulo('');
            setConteudo('');
            setMensagemAnotacao('Anotação criada com sucesso!');
        } catch (error) {
            setMensagemAnotacao('Erro ao criar anotação: ' + error.message);
        }  
   }

   async function enviarFormularioEdicao(event){
      event.preventDefault();
      setMensagemEdicao('');

      const token = localStorage.getItem('token');

      if(!token) {
          setMensagemEdicao('Usuário não autenticado. Faça login novamente.');
          return;
      } 
      if(!anotacaoEmEdicao) {
           setMensagemEdicao('Nenhuma anotação selecionada para edição.');
        return;
      }

      try{
        const anotacaoAtualizada = await atualizarAnotacao(token, anotacaoEmEdicao.id, anotacaoEmEdicao.titulo, anotacaoEmEdicao.conteudo);
        // Atualiza a lista de anotações com a anotação editada
        setAnotacoes(anotacoes.map(anotacao => 
            anotacao.id === anotacaoAtualizada.id ? anotacaoAtualizada : anotacao
        ));
        setAnotacaoEmEdicao(null); // Limpa a anotação em edição após atualizar
        setMensagemEdicao('Anotação atualizada com sucesso!');

      }catch(error){
        setMensagemEdicao('Erro ao editar anotação: ' + error.message);
      }
   }

   async function handleExcluirAnotacao(anotacaoId){
      const confirmar = window.confirm('Tem certeza que deseja excluir esta anotação?');
      
      if(!confirmar){
        return;
      }

      setMensagemEdicao('');
      setMensagemExclusao('');

      const token = localStorage.getItem('token');
        if(!token) {
           setMensagemExclusao('Usuário não autenticado. Faça login novamente.');
           return;
        }

        try{
            await excluirAnotacao(token, anotacaoId);
            // essa linha remove a anotação da lista de anotações sem precisar recarregar a página
            setAnotacoes(anotacoes.filter(anotacao => anotacao.id !== anotacaoId));
            setMensagemExclusao('Anotação excluída com sucesso!');
        }catch(error){
            setMensagemExclusao('Erro ao excluir anotação: ' + error.message);
        }
   }

   if(mostrarPerguntas) {
      return <Perguntas materiaSelecionada={materiaSelecionada} onVoltar={() => setMostrarPerguntas(false)} />;
   }

    return (
        <main className="dashboard-shell">
            <div className="dashboard-container">
                <header className="dashboard-topbar">
                    <div className="dashboard-brand">
                        <span className="dashboard-brand-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M4 19.5V5.8A1.8 1.8 0 0 1 5.8 4H20v15H5.8A1.8 1.8 0 0 0 4 20.8" />
                                <path d="M4 16.5c.5-.7 1.1-1 1.8-1H20M8 8h8M8 11h6" />
                            </svg>
                        </span>
                        <span>estuda<span className="dashboard-brand-period">.</span></span>
                    </div>
                    <div className="dashboard-topbar-note">
                        <span className="dashboard-status-dot" aria-hidden="true" />
                        Seu espaço de estudos
                    </div>
                </header>

                <section className="dashboard-hero" aria-labelledby="dashboard-title">
                    <div className="dashboard-hero-copy">
                        <p className="dashboard-eyebrow">SEU ESPAÇO DE APRENDIZAGEM</p>
                        <h1 id="dashboard-title">Estude no seu ritmo.</h1>
                        <p className="dashboard-hero-description">
                            Organize suas matérias e mantenha o foco no que importa, um passo de cada vez.
                        </p>
                    </div>
                    <div className="dashboard-hero-art" aria-hidden="true">
                        <span className="dashboard-orbit dashboard-orbit--outer" />
                        <span className="dashboard-orbit dashboard-orbit--inner" />
                        <svg viewBox="0 0 100 100" fill="none">
                            <path d="M50 29c-9-6-20-7-31-3v39c11-4 22-3 31 3m0-39c9-6 20-7 31-3v39c-11-4-22-3-31 3m0-39v39" />
                            <path d="M26 37c7-2 13-1 18 2m-18 6c7-2 13-1 18 2m30-10c-7-2-13-1-18 2m18 6c-7-2-13-1-18 2" />
                        </svg>
                    </div>
                </section>

                <section className="dashboard-subjects" aria-labelledby="subjects-title">
                    <div className="dashboard-section-heading">
                        <div>
                            <p className="dashboard-eyebrow">SUA ORGANIZAÇÃO</p>
                            <h2 id="subjects-title">Minhas matérias</h2>
                        </div>
                        <span className="dashboard-subject-count">
                            {materias.length} {materias.length === 1 ? 'matéria' : 'matérias'}
                        </span>
                    </div>

                    <form onSubmit={enviarFormulario}>
                         <label htmlFor="nome">Nome</label>
                        <input
                            type="text"
                            id="nome"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                            placeholder="Nome da matéria"
                        />
                        <button type="submit">Criar Matéria</button>
                    </form>
                     {mensagem && (
                            <p
                                className={`form-message ${mensagem === 'Matéria criada com sucesso!' ? 'form-message--sucesso' : 'form-message--erro'}`}
                                role="status"
                            >
                                {mensagem}
                            </p>
                        )}

                    {materias.length > 0 ? (
                        <ul className="dashboard-subject-list">
                            {materias.map((materia, index) => (
                                <li className="dashboard-subject-card" key={materia.id}>
                                    <span className="dashboard-subject-icon" aria-hidden="true">
                                        <svg viewBox="0 0 24 24" fill="none">
                                            <path d="M4 19.5V5.8A1.8 1.8 0 0 1 5.8 4H20v15H5.8A1.8 1.8 0 0 0 4 20.8" />
                                            <path d="M4 16.5c.5-.7 1.1-1 1.8-1H20M8 8h8M8 11h6" />
                                        </svg>
                                    </span>
                                    <span className="dashboard-subject-name">{materia.nome}</span>
                                    <span className="dashboard-subject-number" aria-hidden="true">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <button onClick={() => setMateriaSelecionada(materia)} type='button'>Selecionar</button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="dashboard-empty-state">
                            <span className="dashboard-empty-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <path d="M4 19.5V5.8A1.8 1.8 0 0 1 5.8 4H20v15H5.8A1.8 1.8 0 0 0 4 20.8" />
                                    <path d="M4 16.5c.5-.7 1.1-1 1.8-1H20M8 8h8M8 11h6" />
                                </svg>
                            </span>
                            <h3>Suas matérias aparecerão aqui</h3>
                            <p>Quando suas matérias estiverem disponíveis, você poderá encontrá-las neste espaço.</p>
                        </div>
                    )}
                </section>
 
                {materiaSelecionada && (
                    <section className="dashboard-notes" aria-labelledby="notes-title">
                        <h2 id="notes-title">Anotações de {materiaSelecionada.nome}</h2>

                        {mensagemExclusao && (
                            <p role="status">{mensagemExclusao}</p>
                        )}

                         {mensagemEdicao && (
                            <p role="status">{mensagemEdicao}</p>
                        )}

                        <form onSubmit={enviarFormularioAnotacao}>
                            <label htmlFor="titulo">Título</label>
                            <input
                                type="text"
                                id="titulo"
                                value={titulo}
                                onChange={(e) => setTitulo(e.target.value)}
                                required
                            />
                            <label htmlFor="conteudo">Conteúdo</label>
                            <textarea
                                id="conteudo"
                                value={conteudo}
                                onChange={(e) => setConteudo(e.target.value)}
                                required
                            />
                            <button type="submit">Criar Anotação</button>
                        </form>
                        {mensagemAnotacao && (
                            <p>{mensagemAnotacao}</p>
                        )     
                        }
                      

                        {anotacoes.length > 0 ? (
                            <ul className="dashboard-note-list">
                                {anotacoes.map((anotacao) => (
                                    <li key={anotacao.id}>
                                        <h3>{anotacao.titulo}</h3>
                                        <p>{anotacao.conteudo}</p>

                                        <button type="button" onClick={() => {setAnotacaoEmEdicao(anotacao);
                                            setMensagemEdicao('');
                                            setMensagemExclusao('');
                                            }}
                                            >Editar
                                        </button>

                                        <button type="button" onClick={() => handleExcluirAnotacao(anotacao.id)}
                                            >Excluir
                                        </button>
                                        
                                            {anotacaoEmEdicao && anotacaoEmEdicao.id === anotacao.id && (
                                                <form onSubmit={enviarFormularioEdicao}>
                                                    <label htmlFor="titulo-edicao">Título</label>
                                                    <input
                                                        type="text"
                                                        id="titulo-edicao"
                                                        value={anotacaoEmEdicao.titulo}
                                                        onChange={(e) => setAnotacaoEmEdicao({...anotacaoEmEdicao, titulo: e.target.value})}
                                                        required
                                                    />
                                                    <label htmlFor="conteudo-edicao">Conteúdo</label>
                                                    <textarea
                                                        id="conteudo-edicao"
                                                        value={anotacaoEmEdicao.conteudo}
                                                        onChange={(e) => setAnotacaoEmEdicao({...anotacaoEmEdicao, conteudo: e.target.value})}
                                                        required
                                                    />
                                                    <button type="submit">Atualizar</button>
                                                    <button type="button" onClick={() => {setAnotacaoEmEdicao(null);setMensagemEdicao('');}}>Cancelar</button>
                                                </form>  
                                            )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                              <p>Nenhuma anotação cadastrada nesta matéria.</p>
                        )}
                    </section>
                )}

                {materiaSelecionada && (
                     <section className="dashboard-question-link">
                        <button 
                        type="button" onClick={() => setMostrarPerguntas(true)}>
                        Ver perguntas
                        </button>
                     </section>
                )}
                
                <footer className="dashboard-footer">
                    <span>Um passo de cada vez.</span>
                    <span>Seu aprendizado, no seu tempo.</span>
                </footer>
            </div>
        </main>
    )
}

export default Dashboard;
import { useState, useEffect } from 'react';
import { listarMinhasMaterias, criarMateria } from '../services/materiaService';
import {
    listarAnotacoesPorMateria,
    criarAnotacao,
    atualizarAnotacao,
    excluirAnotacao
} from '../services/anotacaoService';
import Perguntas from './Perguntas';
import TutorChat from './TutorChat';

function Dashboard({onSair}) {
    const [materias, setMaterias] = useState([]);
    const [nome, setNome] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [materiaSelecionada, setMateriaSelecionada] = useState(null);
    const [anotacoes, setAnotacoes] = useState([]);
    const [titulo, setTitulo] = useState('');
    const [conteudo, setConteudo] = useState('');
    const [mensagemAnotacao, setMensagemAnotacao] = useState('');
    const [anotacaoEmEdicao, setAnotacaoEmEdicao] = useState(null);
    const [mensagemEdicao, setMensagemEdicao] = useState('');
    const [mensagemExclusao, setMensagemExclusao] = useState('');
    const [mostrarPerguntas, setMostrarPerguntas] = useState(false);
    const [mostrarTutorChat,setMostrarTutorChat] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            listarMinhasMaterias(token)
                .then((dados) => setMaterias(dados))
                .catch((error) => {
                    console.error('Erro ao carregar matérias:', error);
                });
        }
    }, []);

    useEffect(() => {
        
        const token = localStorage.getItem('token');

        if (materiaSelecionada && token) {
            listarAnotacoesPorMateria(materiaSelecionada.id, token)
                .then((dados) => setAnotacoes(dados))
                .catch((error) => {
                    console.error('Erro ao carregar anotações:', error);
                });
        }
    }, [materiaSelecionada]);

    async function enviarFormulario(event) {
        event.preventDefault();
        setMensagem('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMensagem('Usuário não autenticado. Faça login novamente.');
            return;
        }

        try {
            const novaMateria = await criarMateria(token, nome);
            setMaterias((lista) => [...lista, novaMateria]);
            setNome('');
            setMensagem('Matéria criada com sucesso!');
        } catch (error) {
            setMensagem('Erro ao criar matéria: ' + error.message);
        }
    }

    async function enviarFormularioAnotacao(event) {
        event.preventDefault();
        setMensagemAnotacao('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMensagemAnotacao('Usuário não autenticado. Faça login novamente.');
            return;
        }

        if (!materiaSelecionada) {
            setMensagemAnotacao('Selecione uma matéria antes de criar a anotação.');
            return;
        }

        try {
            const novaAnotacao = await criarAnotacao(
                token,
                materiaSelecionada.id,
                titulo,
                conteudo
            );

            setAnotacoes((lista) => [...lista, novaAnotacao]);
            setTitulo('');
            setConteudo('');
            setMensagemAnotacao('Anotação criada com sucesso!');
        } catch (error) {
            setMensagemAnotacao('Erro ao criar anotação: ' + error.message);
        }
    }

    async function enviarFormularioEdicao(event) {
        event.preventDefault();
        setMensagemEdicao('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMensagemEdicao('Usuário não autenticado. Faça login novamente.');
            return;
        }

        if (!anotacaoEmEdicao) {
            setMensagemEdicao('Nenhuma anotação selecionada para edição.');
            return;
        }

        try {
            const anotacaoAtualizada = await atualizarAnotacao(
                token,
                anotacaoEmEdicao.id,
                anotacaoEmEdicao.titulo,
                anotacaoEmEdicao.conteudo
            );

            setAnotacoes((lista) =>
                lista.map((anotacao) =>
                    anotacao.id === anotacaoAtualizada.id
                        ? anotacaoAtualizada
                        : anotacao
                )
            );

            setAnotacaoEmEdicao(null);
            setMensagemEdicao('Anotação atualizada com sucesso!');
        } catch (error) {
            setMensagemEdicao('Erro ao editar anotação: ' + error.message);
        }
    }

    async function handleExcluirAnotacao(anotacaoId) {
        const confirmar = window.confirm(
            'Tem certeza que deseja excluir esta anotação?'
        );

        if (!confirmar) {
            return;
        }

        setMensagemEdicao('');
        setMensagemExclusao('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMensagemExclusao('Usuário não autenticado. Faça login novamente.');
            return;
        }

        try {
            await excluirAnotacao(token, anotacaoId);

            setAnotacoes((lista) =>
                lista.filter((anotacao) => anotacao.id !== anotacaoId)
            );

            if (anotacaoEmEdicao?.id === anotacaoId) {
                setAnotacaoEmEdicao(null);
            }

            setMensagemExclusao('Anotação excluída com sucesso!');
        } catch (error) {
            setMensagemExclusao('Erro ao excluir anotação: ' + error.message);
        }
    }

    if (mostrarPerguntas) {
        return (
            <Perguntas
                materiaSelecionada={materiaSelecionada}
                onVoltar={() => setMostrarPerguntas(false)}
            />    
        );
    }

    if (mostrarTutorChat){
        return(
            <TutorChat
            onVoltar={() => setMostrarTutorChat(false)}
            onSair={onSair}
            />
        )
    }

    return (
        <main>
            <header>
                <h1>Plataforma de Estudos</h1>
            </header>

            <button type="button" onClick={onSair}>
                Sair da Conta
            </button>

            <section>
                <h2>Minhas matérias</h2>

                <form onSubmit={enviarFormulario}>
                    <label htmlFor="nome">Nome da matéria</label>
                    <input
                        type="text"
                        id="nome"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required
                    />

                    <button type="submit">Criar Matéria</button>
                </form>

                {mensagem && <p role="status">{mensagem}</p>}

                {materias.length > 0 ? (
                    <ul>
                        {materias.map((materia) => (
                            <li key={materia.id}>
                                <span>{materia.nome}</span>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMateriaSelecionada(materia);
                                        setAnotacaoEmEdicao(null);
                                        setMensagemAnotacao('');
                                        setMensagemEdicao('');
                                        setMensagemExclusao('');
                                    }}
                                >
                                    Selecionar
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>Nenhuma matéria cadastrada.</p>
                )}
            </section>

            {materiaSelecionada && (
                <section>
                    <h2>Anotações de {materiaSelecionada.nome}</h2>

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
                        <p role="status">{mensagemAnotacao}</p>
                    )}

                    {mensagemEdicao && (
                        <p role="status">{mensagemEdicao}</p>
                    )}

                    {mensagemExclusao && (
                        <p role="status">{mensagemExclusao}</p>
                    )}

                    {anotacoes.length > 0 ? (
                        <ul>
                            {anotacoes.map((anotacao) => (
                                <li key={anotacao.id}>
                                    <h3>{anotacao.titulo}</h3>
                                    <p>{anotacao.conteudo}</p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAnotacaoEmEdicao(anotacao);
                                            setMensagemEdicao('');
                                            setMensagemExclusao('');
                                        }}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleExcluirAnotacao(anotacao.id)
                                        }
                                    >
                                        Excluir
                                    </button>

                                    {anotacaoEmEdicao?.id === anotacao.id && (
                                        <form onSubmit={enviarFormularioEdicao}>
                                            <label htmlFor="titulo-edicao">
                                                Título
                                            </label>
                                            <input
                                                type="text"
                                                id="titulo-edicao"
                                                value={anotacaoEmEdicao.titulo}
                                                onChange={(e) =>
                                                    setAnotacaoEmEdicao({
                                                        ...anotacaoEmEdicao,
                                                        titulo: e.target.value
                                                    })
                                                }
                                                required
                                            />

                                            <label htmlFor="conteudo-edicao">
                                                Conteúdo
                                            </label>
                                            <textarea
                                                id="conteudo-edicao"
                                                value={anotacaoEmEdicao.conteudo}
                                                onChange={(e) =>
                                                    setAnotacaoEmEdicao({
                                                        ...anotacaoEmEdicao,
                                                        conteudo: e.target.value
                                                    })
                                                }
                                                required
                                            />

                                            <button type="submit">
                                                Atualizar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAnotacaoEmEdicao(null);
                                                    setMensagemEdicao('');
                                                }}
                                            >
                                                Cancelar
                                            </button>
                                        </form>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>Nenhuma anotação cadastrada nesta matéria.</p>
                    )}

                    <button
                        type="button"
                        onClick={() => setMostrarPerguntas(true)}
                    >
                        Ver perguntas
                    </button>

                    <button
                        type="button"
                        onClick={() => setMostrarTutorChat(true)}
                    >
                        Abrir tutor com IA
                    </button>
                </section>
            )}
        </main>
    );
}

export default Dashboard;
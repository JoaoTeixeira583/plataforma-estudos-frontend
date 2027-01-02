import { useState,useEffect } from "react"
import {criarConversa, enviarMensagem} from "../services/tutorChatService"
import { listarHistorico } from "../services/tutorChatService";
import { listarConversas } from "../services/tutorChatService";
import { renomearConversa } from "../services/tutorChatService";
import { excluirConversa } from "../services/tutorChatService";


function TutorChat({onVoltar,onSair}) {

    const [mensagem,setMensagem] = useState('');
    // para ler o id salvo quando atualizar a pagina
    const [conversaId, setConversaId] = useState(() => {
    const idSalvo = localStorage.getItem('conversaId');
    return idSalvo ? Number(idSalvo) : null;
    });
    const [mensagemErro,setMensagemErro] = useState('');
    const [mensagens,setMensagens] = useState([]);
    const [conversas,setConversas] = useState([]);
    const [conversaEmEdicao,setConversaEmEdicao] = useState(null);
    const [novoTitulo,setNovoTitulo] = useState('');
    const [mensagemRenomeacao,setMensagemRenomeacao] = useState('');
    const [enviandoMensagem,setEnviandoMensagem] = useState(false);


    useEffect(()=>{
        const token = localStorage.getItem('token');

        async function carregarHistorico() {
            try {
                const historicoConversa = await listarHistorico(token,conversaId);
                setMensagens(historicoConversa);
            } catch {
                setMensagemErro('Não foi possível carregar o histórico da conversa. Tente novamente.');
            }  
        }

        if(token && conversaId){
          carregarHistorico();
        }
    },[conversaId])

    useEffect(() =>{
        const token = localStorage.getItem('token');
        
        async function carregarConversas(){
            try {
                const listaConversa = await listarConversas(token);
                setConversas(listaConversa);
            } catch {
                setMensagemErro('Não foi possível carregar a conversa. Tente novamente.');
            }
        }
        
        if(token){
           carregarConversas();
        }
    },[])

    async function enviarFormulario(event) {
        event.preventDefault();
        setMensagemErro('');

        const token = localStorage.getItem('token');
        if(!token){
            setMensagemErro('Você precisa estar logado para enviar uma mensagem ao tutor.');
            return
        }
        setEnviandoMensagem(true);
        
        try {

          let idAtual = conversaId;

          if(idAtual === null){
            const conversa = await criarConversa(token);
            idAtual = conversa.id;
            setConversaId(conversa.id)
            setConversas((listaAnterior) => [conversa, ...listaAnterior])
            // grava o id no navegador
            localStorage.setItem('conversaId',conversa.id);
          }

          const respostaTutor = await enviarMensagem(token,idAtual,mensagem);
          
          // adicionar mensagem ao historico
          setMensagens((listaAnterior) => [
            ...listaAnterior,
            {
                papel:'USUARIO',
                conteudo:mensagem
            }
          ])

          // resposta do tutor ao historico
           setMensagens((listaAnterior) => [
            ...listaAnterior,
            {
                papel:'TUTOR',
                conteudo:respostaTutor.resposta
            }
          ])

          setMensagem('')
          const listaAtualizada = await listarConversas(token)
          setConversas(listaAtualizada);
        } catch {
            setMensagemErro('Não foi possível enviar a mensagem ou atualizar as conversas.')
        } finally {
            setEnviandoMensagem(false);
        }
    }

     function iniciarNovaConversa() {
        // remover a chaver conversaID
        localStorage.removeItem('conversaId');
        setConversaId(null);
        setMensagens([]);
        setMensagem('');
        setMensagemErro('');
    }

    async function abrirConversa(idConversa) {
        const token = localStorage.getItem('token');

        if(!token){
            setMensagemErro('Você precisa estar logado para abrir uma conversa.');
            return;
        }

        setMensagens([]);
        setMensagemErro('');

        setConversaId(idConversa);
        localStorage.setItem('conversaId', idConversa);

        try {
            const conversa =  await listarHistorico(token,idConversa);
            setMensagens(conversa);
        } catch {
            setMensagemErro('Não foi possível abrir esta conversa. Tente novamente.');
        }
    }

    async function salvarRenomeacao(event) {
        event.preventDefault();
        setMensagemRenomeacao('');

        const token = localStorage.getItem('token');

        if(!token || !conversaEmEdicao){
          setMensagemRenomeacao('Erro ao atualizar conversa');
          return;
        }

        try {
            const conversaAtualizado = await renomearConversa(token,conversaEmEdicao.id,novoTitulo);
            setConversas((listaAnterior)=>
               listaAnterior.map((conversa)=>(
                conversa.id === conversaAtualizado.id
                   ? conversaAtualizado
                   : conversa
               ))
            ) 
            setConversaEmEdicao(null);
            setMensagemRenomeacao('Título da conversa atualizado com sucesso!');
        } catch {
            setMensagemRenomeacao('Não foi possível atualizar esta conversa. Tente novamente.');
        }  
    }

    async function handleExcluirConversa(idConversa) {
        const confirmar = window.confirm(
            'Tem certeza que deseja excluir esta conversa?'
        );

        if(!confirmar){
           return;
        }

        const token = localStorage.getItem('token');

        if (!token) {
            setMensagemErro('Usuário não autenticado. Faça login novamente.');
            return;
        }

        try {
            await excluirConversa(token,idConversa)

             if (conversaId === idConversa) {
                localStorage.removeItem('conversaId');
                setConversaId(null);
                setMensagens([]);

            }
            setConversas((lista) =>
                lista.filter((conversa) => conversa.id !== idConversa)
            );

            if (conversaEmEdicao?.id === idConversa) {
                setConversaEmEdicao(null);
            }
        } catch (error) {
            setMensagemErro('Erro ao excluir conversa: ' + error.message);
        }
    }

    return(
        <main>
            <h1>Tutor com IA</h1>
            <button onClick={onVoltar} type="button">
                Voltar
            </button>
            <button onClick={iniciarNovaConversa} type="button">
                Nova conversa
            </button>

            <button type="button" onClick={onSair}>
                Sair da Conta
            </button>
            
            <section>
                <h3>Minhas conversas</h3>
                {conversas.length === 0 && (
                    <p>Nenhuma conversa iniciada  ainda.</p>
                )}
                {conversas.map((conversa)=>(
                    <div key={conversa.id}>
                       <h4>{conversa.titulo}</h4>
                       <button type="button" onClick={()=> abrirConversa(conversa.id)}>abrir</button>
                       <button type="button" onClick={() =>{setConversaEmEdicao(conversa); setNovoTitulo(conversa.titulo); setMensagemRenomeacao('')}}>Renomear</button>
                       <button type="button" onClick={() => {handleExcluirConversa(conversa.id)}}>Excluir</button>

                       {conversaEmEdicao?.id === conversa.id &&(
                         <form onSubmit={salvarRenomeacao}>
                            <label htmlFor="titulo">Titulo</label>
                            <input
                            id="titulo"
                            value={novoTitulo}
                            onChange={(e) => setNovoTitulo(e.target.value)}
                            type="text"
                            maxLength={100}
                            required
                            />
                            <button type="submit">salvar</button>
                            <button type="button" onClick={() => {setConversaEmEdicao(null); setMensagemRenomeacao('')}}>Cancelar</button>
                         </form>
                       )} 
                    </div>
                ))}
                {mensagemRenomeacao}
            </section>
            
            <section>
                <h3>Historico da conversa</h3>
                {conversaId === null && (
                    <p>Selecione uma conversa para ver o histórico.</p>
                )}
                {mensagens.length > 0 && (
                    mensagens.map((item,index) =>(
                        <div key={index}>
                            <p>{item.papel}</p>
                            <p>{item.conteudo}</p>
                        </div>
                    ))
                )}
            </section>


            {/* formulario */}
            <form onSubmit={enviarFormulario}>
                <label htmlFor="mensagem">Mensagem</label>
                    <textarea
                    id="mensagem"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    required
                    >

                    </textarea>

                    <button type="submit" disabled={enviandoMensagem}>
                        {enviandoMensagem ? 'Aguardando resposta...' : 'Enviar mensagem'}
                    </button>
            </form>

            {mensagemErro && (
                <p>{mensagemErro}</p>
            )}

        </main>
    )
}

export default TutorChat
import { useState,useEffect } from "react"
import {criarConversa, enviarMensagem} from "../services/tutorChatService"
import { listarHistorico } from "../services/tutorChatService";
import { listarConversas } from "../services/tutorChatService";


function TutorChat({onVoltar}){

    const [mensagem,setMensagem] = useState('');
    // para ler o id salvo quando atualizar a pagina
    const [conversaId,setConversaId] = useState(localStorage.getItem('conversaId'));
    const [mensagemErro,setMensagemErro] = useState('');
    const [resposta,setResposta] = useState('');
    const [mensagens,setMensagens] = useState([]);
    const [conversas,setConversas] = useState([]);


    useEffect(()=>{
        const token = localStorage.getItem('token');

        async function carregarHistorico() {
            try {
                const historicoConversa = await listarHistorico(token,conversaId);
                setMensagens(historicoConversa);
            } catch (error) {
                setMensagemErro('Não foi possível carregar o histórico da conversa. Tente novamente.');
            }  
        }

        if(token && conversaId){
          carregarHistorico();
        }
    },[])

    useEffect(() =>{
        const token = localStorage.getItem('token');
        
        async function carregarConversas(){
            try {
                const listaConversa = await listarConversas(token);
                setConversas(listaConversa);
            } catch (error) {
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
          const listaAtualizada = await listarConversas(token)
          setConversas(listaAtualizada);
          setResposta(respostaTutor.resposta)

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
        } catch (error) {
            setMensagemErro('Não foi possível enviar a mensagem ou atualizar as conversas.')
        }    
    }

     function iniciarNovaConversa() {
        // remover a chaver conversaID
        localStorage.removeItem('conversaId');
        setConversaId(null);
        setMensagens([]);
        setMensagem('');
        setMensagemErro('');
        setResposta('');
    }

    async function abrirConversa(idConversa) {
        const token = localStorage.getItem('token');

        if(!token){
            setMensagemErro('Você precisa estar logado para abrir uma conversa.');
            return;
        }

        setMensagens([]);
        setMensagemErro('');
        setResposta('');

        setConversaId(idConversa);
        localStorage.setItem('conversaId', idConversa);

        try {
            const conversa =  await listarHistorico(token,idConversa);
            setMensagens(conversa);
        } catch (error) {
            setMensagemErro('Não foi possível abrir esta conversa. Tente novamente.');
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

            <section>
                <h3>Minhas conversas</h3>
                {conversas.map((conversa)=>(
                    <div key={conversa.id}>
                       <h4>{conversa.titulo}</h4>
                       <button type="button" onClick={()=> abrirConversa(conversa.id)}>abrir</button>
                    </div>
                ))}
            </section>
            
            <section>
                <h3>Historico da conversa</h3>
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

                    <button type="submit">
                        Enviar mensagem
                    </button>
            </form>

            {resposta && (
                <p>{resposta}</p>
            )}

            {mensagemErro && (
                <p>{mensagemErro}</p>
            )}

        </main>
    )
}

export default TutorChat
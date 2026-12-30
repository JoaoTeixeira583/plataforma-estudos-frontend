import { useState } from "react"
import {criarConversa, enviarMensagem} from "../services/tutorChatService"


function TutorChat({onVoltar}){

    const [mensagem,setMensagem] = useState('');
    const [conversaId,setConversaId] = useState(null);
    const [mensagemErro,setMensagemErro] = useState('');
    const [resposta,setResposta] = useState('');
    const [mensagens,setMensagens] = useState([]);


    async function enviarFormulario(event) {
        event.preventDefault();
        setMensagemErro('');

        const token = localStorage.getItem('token');
        
        try {

          let idAtual = conversaId;

          if(idAtual === null){
            const conversa = await criarConversa(token);
            idAtual = conversa.id;
            setConversaId(conversa.id);
          }

          const respostaTutor = await enviarMensagem(token,idAtual,mensagem);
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
            setMensagemErro('Não foi possível criar a conversa: ' + error.message)
        }    
    }

    return(
        <main>
            <h1>Tutor com IA</h1>
            <button onClick={onVoltar} type="button">
                voltar
            </button>
            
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
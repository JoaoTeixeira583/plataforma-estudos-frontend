import { useEffect,useState } from "react";
import {listarAnotacoesPorMateria} from "../services/anotacaoService"
import { gerarPerguntas } from "../services/perguntaService";

function GerarPerguntas({ materiaSelecionada , onVoltar }){

    const [anotacoes,setAnotacoes] = useState([]);
    const [anotacaoId,setAnotacaoId] = useState('');
    const [nivel,setNivel] = useState('');
    const [tipo,setTipo] = useState('');
    const [quantidade,setQuantidade] = useState(1);
    const [mensagem,setMensagem] = useState('');
    const [gerandoPerguntas,setGerandoPerguntas] = useState(false);

    useEffect(()=> {
        const token = localStorage.getItem('token');

        if(materiaSelecionada && token){
           listarAnotacoesPorMateria(materiaSelecionada.id,token)
           // data seria as informações retornadas da api
               .then((data) => setAnotacoes(data))
               .catch((error) => console.error(error))
        }
    },[materiaSelecionada])

    async function enviarFormularioGeracao(event) {
        event.preventDefault();
        setMensagem('');

        const token = localStorage.getItem('token')

        if(!token){
            setMensagem("Você precisa estar logado para gerar perguntas");
            return;
        }

        const dadosGeracao = {
            anotacaoId: Number(anotacaoId),
            nivel,
            tipo,
            quantidade: Number(quantidade) 
        }

        setGerandoPerguntas(true)

        try {
            const perguntasGeradas = await gerarPerguntas(token,dadosGeracao);
            setMensagem("Perguntas geradas com sucesso!");
            onVoltar();
        } catch (error) {
            setMensagem("Não foi possível gerar as perguntas. Tente novamente");
        } finally {
            setGerandoPerguntas(false)
        }
    }

    return(
        <main>
            <h1>Gerar perguntas com IA</h1>

            <form onSubmit={enviarFormularioGeracao}>
                <label htmlFor="anotacao">Anotações</label>
                <select
                 id="anotacao"
                 value={anotacaoId}
                 onChange={(e)=> setAnotacaoId(e.target.value)}
                 required
                >
                <option value="">Selecione uma anotação</option>
                {anotacoes.map((anotacao) =>(
                    <option key={anotacao.id} value={anotacao.id}>
                        {anotacao.titulo}
                    </option>
                ))}
                </select>

                <label htmlFor="nivel">Nível</label>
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

                <label htmlFor="quantidade">Quantidade</label>

                <input
                type="number"
                id="quantidade"
                value={quantidade}
                onChange={(e)=> setQuantidade(e.target.value)}
                min={1}
                max={10}
                required
                />   

                <button type="submit" disabled={gerandoPerguntas}>
                    {gerandoPerguntas ? 'Gerando perguntas...' : 'Gerar perguntas'}
                </button>

            </form>

            {mensagem && (
                <p role="status">
                   {mensagem}
                </p>
            )}

            <button type="button" onClick={onVoltar}>Voltar</button>
        </main>
    )
}

export default GerarPerguntas;
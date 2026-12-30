export async function responderPergunta(token,perguntaId,conteudo) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/respostas`, { 
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },

        body: JSON.stringify({perguntaId,conteudo})
        });

        const dados = await response.json();

        if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao responder pergunta');
        }

        return dados;
}

export async function listarRespostasPorMateria(materiaId,token) {

    const response = await fetch(`${import.meta.env.VITE_API_URL}/respostas/materias/${materiaId}`, { 
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar respostas');
    }

    return dados;
}
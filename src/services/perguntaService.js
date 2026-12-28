export async function listarPerguntasPorMateria(materiaId, token){
      
    const response = await fetch(`${import.meta.env.VITE_API_URL}/perguntas/materias/${materiaId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar perguntas');
    }

    return dados;   
}

export async function criarPergunta(token, perguntaData){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/perguntas`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(perguntaData)
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao criar pergunta');
    }

    return dados;
}

export async function atualizarPergunta(token, perguntaId, perguntaData){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/perguntas/${perguntaId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(perguntaData)
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao atualizar pergunta');
    }

    return dados;
}

export async function deletarPergunta(token, perguntaId){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/perguntas/${perguntaId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if(!response.ok){
        const dados = await response.json();
        throw new Error(dados.mensagem || 'Erro ao deletar pergunta');
    }
}

export async function gerarPerguntas(token,dadosGeracao){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/perguntas/gerar`,{
        method: 'POST',
        headers: {
             'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(dadosGeracao)
    });

    const dados = await response.json();

    if(!response.ok){
       throw new Error(dados.mensagem || 'Erro ao gerar perguntas');
    }
    
    return dados;
}
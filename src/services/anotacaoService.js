export async function listarAnotacoesPorMateria(materiaId, token) {
    
    const response = await fetch(`${import.meta.env.VITE_API_URL}/anotacoes/materia/${materiaId}`, { 
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
        });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar anotações');
    }

    return dados;
}

export async function criarAnotacao(token, materiaId, titulo, conteudo) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/anotacoes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        // Envia os dados da anotação no corpo da requisição
        // transforma os dados me json em string para enviar na requisição
        body: JSON.stringify({ materiaId, titulo, conteudo })
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao criar anotação');
    }

    return dados;
}

export async function atualizarAnotacao(token, anotacaoId, titulo, conteudo) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/anotacoes/${anotacaoId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ titulo, conteudo })
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao atualizar anotação');
    }

    return dados;
}

export async function excluirAnotacao(token, anotacaoId) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/anotacoes/${anotacaoId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        },
    });

    if(!response.ok){
        const dados = await response.json();
        throw new Error(dados.mensagem || 'Erro ao excluir anotação');
    }
}
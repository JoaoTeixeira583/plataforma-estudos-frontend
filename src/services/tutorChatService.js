export async function criarConversa(token) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas`, { 
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao criar a conversa');
    }

    return dados;
}

export async function enviarMensagem(token,conversaId,conteudo) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas/${conversaId}/mensagens`, { 
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },

        body: JSON.stringify({conteudo})
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao enviar mensagem');
    }

    return dados;
}

export async function listarHistorico(token,conversaId) {
     const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas/${conversaId}/mensagens`, { 
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    const dados = await response.json();

     if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar historico');
    }

    return dados;
}

export async function listarConversas(token) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas`, { 
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    const dados = await response.json();

     if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar conversas');
    }

    return dados;
}

export async function renomearConversa(token,conversaId,titulo){
       const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas/${conversaId}/titulo`, { 
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body:JSON.stringify({titulo})
        });
    
    const dados = await response.json();

     if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao atualizar titulo');
    }

    return dados;
}

export async function excluirConversa(token,conversaId){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/conversas/${conversaId}`, { 
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        },
    });

    if(!response.ok){
        const dados = await response.json();
        throw new Error(dados.mensagem || 'Erro ao excluir conversa');
    }
}
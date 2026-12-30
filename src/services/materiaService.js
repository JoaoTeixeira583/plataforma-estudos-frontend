export async function listarMinhasMaterias(token) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/materias`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao listar matérias');
    }

    // devolver uma lista de matérias
    return dados;
}

export async function criarMateria(token, nome) {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/materias`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nome })
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao criar matéria');
    }

    return dados;
}
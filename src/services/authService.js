export async function login(email,senha){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        // transforma as credenciais em objeto
        body: JSON.stringify({ email, senha })
    });

    // lê o JSON da resposta da API.
    const dados = await response.json();

    // se não for lança um erro
    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao fazer login');
    }

    // devolve o token de autenticação retornado pela API.
    return dados.token;
}

export async function cadastrarUsuario(nome,email,senha){
    const response = await fetch(`${import.meta.env.VITE_API_URL}/usuarios`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nome, email, senha })
    });

    const dados = await response.json();

    if(!response.ok){
        throw new Error(dados.mensagem || 'Erro ao cadastrar usuário');
    }

    return dados;
}
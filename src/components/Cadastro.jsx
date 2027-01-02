import { useState } from 'react';
import { cadastrarUsuario } from '../services/authService';
import {login} from '../services/authService';

function Cadastro({onVoltarLogin, onCadastroSucesso}) {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    async function enviarFormulario(event) {
        event.preventDefault();
        if (senha !== confirmarSenha) {
            setMensagem('As senhas não coincidem.');
            return;
        }
        setMensagem('');

       try {
            await cadastrarUsuario(nome, email, senha);

            const token = await login(email, senha);
            localStorage.setItem('token', token);
            onCadastroSucesso();   // Chama a função de callback para indicar sucesso no cadastro e login
        } catch (error) {
            setMensagem(error.message);
        }
    }

    return (
        <>
        <form onSubmit={enviarFormulario}>
            <div>
                <label htmlFor="nome">Nome:</label>
                <input
                    type="text"
                    id="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    required
                />
            </div>
            <div>
                <label htmlFor="email">Email:</label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={254}
                    required     
                />
            </div>
            <div>
                <label htmlFor="senha">Senha:</label>
                <input
                    type="password"
                    id="senha"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    minLength={8}
                    maxLength={64}
                    required   
                />
            </div>
            <div>
                <label htmlFor="confirmarSenha">Confirmar Senha:</label>
                <input
                    type="password"
                    id="confirmarSenha"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    minLength={8}
                    maxLength={64}
                    required   
                />
            </div>
            <button type="submit">Cadastrar</button>
            {mensagem && <p>{mensagem}</p>}
        </form>
        <button 
        type="button"
        onClick={onVoltarLogin}
        >
            Voltar para Login
        </button>
        </>
    )
}

export default Cadastro;
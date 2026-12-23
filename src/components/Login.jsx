import { useState } from 'react';
import { login } from "../services/authService";

function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');

    async function enviarFormulario(event) {
        event.preventDefault();
        setMensagem(""); // Limpa a mensagem antes de tentar o login

        try {
            const token = await login(email, senha);
            localStorage.setItem('token', token);
            setMensagem('Login realizado com sucesso!');
        } catch (error) {
            setMensagem(error.message);
        }
    }

    return(
        <main>
            <h1>Entrar</h1>

            <form onSubmit={enviarFormulario}>
                <div>
                    <label htmlFor="email">Email:</label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                        required
                    />
                </div>
                <button type="submit">Entrar</button>
            </form>
            {mensagem && <p>{mensagem}</p>}
        </main>
    )
}

export default Login;
import { useState } from 'react';
import { login } from "../services/authService";


function Login({ onLoginSucesso,abrirCadastro }) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');

    async function enviarFormulario(event) {
        event.preventDefault();
        setMensagem(""); // Limpa a mensagem antes de tentar o login

        try {
            const token = await login(email, senha);
            localStorage.setItem('token', token);
            onLoginSucesso(); // Chama a função de callback para indicar sucesso no login
        } catch (error) {
            setMensagem(error.message);
        }
    }

    return (
        <main className="login-page">
            <section className="login-intro" aria-label="Sobre a plataforma">
                <div className="brand" aria-label="Plataforma Estudos">
                    <span className="brand-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M4 19.5V5.8a1.8 1.8 0 0 1 1.8-1.8H20v15H5.8A1.8 1.8 0 0 0 4 20.8" />
                            <path d="M4 16.5c.5-.7 1.1-1 1.8-1H20M8 8h8M8 11h6" />
                        </svg>
                    </span>
                    <span>estuda<span className="brand-period">.</span></span>
                </div>

                <div className="intro-copy">
                    <span className="intro-label">UM PASSO DE CADA VEZ</span>
                    <h1>Seu próximo passo começa aqui.</h1>
                    <p>Um espaço tranquilo para organizar seus estudos e seguir em frente no seu ritmo.</p>
                    <div className="study-note">
                        <span className="note-mark" aria-hidden="true">“</span>
                        <p>Pequenos avanços todos os dias também levam longe.</p>
                    </div>
                </div>

                <span className="intro-footer">Seu caminho de aprendizagem, no seu tempo.</span>
            </section>

            <section className="login-area" aria-labelledby="login-title">
                <div className="login-card">
                    <div className="card-heading">
                        <span className="welcome-label">BEM-VINDO DE VOLTA</span>
                        <h2 id="login-title">Acesse sua conta</h2>
                        <p>Entre para continuar de onde parou.</p>
                    </div>

                    <form className="login-form" onSubmit={enviarFormulario}>
                        <div className="form-field">
                            <label htmlFor="email">E-mail</label>
                            <input
                                type="email"
                                id="email"
                                autoComplete="email"
                                placeholder="voce@exemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-field">
                            <label htmlFor="senha">Senha</label>
                            <input
                                type="password"
                                id="senha"
                                autoComplete="current-password"
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                required
                            />
                        </div>
                        <button className="submit-button" type="submit">
                            Entrar na plataforma
                            <span aria-hidden="true">→</span>
                        </button>
                        {mensagem && (
                            <p
                                className={`form-message ${mensagem === 'Login realizado com sucesso!' ? 'form-message--sucesso' : 'form-message--erro'}`}
                                role="status"
                            >
                                {mensagem}
                            </p>
                        )}
                    </form>

                    <button
                      type="button"
                      onClick={abrirCadastro}
                    >
                      Não tem uma conta? Cadastre-se
                    </button>

                    <p className="secure-note">
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <rect x="3" y="7" width="10" height="7" rx="1.5" />
                            <path d="M5.5 7V4.8a2.5 2.5 0 0 1 5 0V7M8 10v1.5" />
                        </svg>
                        Seus dados são mantidos em segurança.
                    </p>
                    <p className="mobile-footer">Seu caminho de aprendizagem, no seu tempo.</p>
                </div>
            </section>
        </main>
    )
}

export default Login;
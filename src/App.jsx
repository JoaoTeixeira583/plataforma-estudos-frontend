import Login from './components/Login'
import './App.css'
import Dashboard from './components/Dashboard'
import { useState } from 'react'
import Cadastro from './components/Cadastro'

function App() {

  // para ficar autenticada depois de o site atualizar o site
  const [pessoaAutenticada, setPessoaAutenticada] = useState(
    () => Boolean(localStorage.getItem('token'))
  );

  const [mostrarCadastro, setMostrarCadastro] = useState(false);

  function concluirLogin(){
    setPessoaAutenticada(true);
  }

  function sairDaConta(){
    localStorage.removeItem('token');
    localStorage.removeItem('conversaId');
    setPessoaAutenticada(false);
    setMostrarCadastro(false);
  }

  function abrirCadastro(){
    setMostrarCadastro(true);
  }

  function voltarParaLogin(){
    setMostrarCadastro(false);
  }

  return(
    pessoaAutenticada ? <Dashboard onSair={sairDaConta} /> : mostrarCadastro ? <Cadastro  onVoltarLogin={voltarParaLogin} onCadastroSucesso={concluirLogin} /> : <Login abrirCadastro={abrirCadastro} onLoginSucesso={concluirLogin} />
  )
}

export default App

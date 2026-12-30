import Login from './components/Login'
import './App.css'
import Dashboard from './components/Dashboard'
import { useState } from 'react'

function App() {

  // para ficar autenticada depois de o site atualizar o site
  const [pessoaAutenticada, setPessoaAutenticada] = useState(false);

  function concluirLogin(){
    setPessoaAutenticada(true);
  }

  return(
    pessoaAutenticada ? <Dashboard /> : <Login onLoginSucesso={concluirLogin} />
  )
}

export default App

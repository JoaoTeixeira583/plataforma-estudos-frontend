import Login from './components/Login'
import './App.css'
import Dashboard from './components/Dashboard'
import { useState } from 'react'

function App() {

  const [pessoaAutenticada, setPessoaAutenticada] = useState(false);

  function concluirLogin(){
    setPessoaAutenticada(true);
  }

  return(
    pessoaAutenticada ? <Dashboard /> : <Login onLoginSucesso={concluirLogin} />
  )
}

export default App

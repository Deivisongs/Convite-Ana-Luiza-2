const formLogin = document.getElementById("form-login");
const loginErro = document.getElementById("login-erro");
const secaoLogin = document.getElementById("login");
const secaoLista = document.getElementById("lista");
const cabecalho = document.getElementById("cabecalho");
const corpo = document.getElementById("corpo");
const total = document.getElementById("total");
const botaoBaixar = document.getElementById("baixar");
const botaoSair = document.getElementById("sair");

let linhas = [];

async function buscarRespostas(usuario, senha) {
  const parametros = new URLSearchParams({ acao: "listar", login: usuario, senha });
  const resposta = await fetch(`${URL_PLANILHA}?${parametros.toString()}`);
  return resposta.json();
}

function mostrarLista() {
  const [titulos = [], ...registros] = linhas;

  cabecalho.innerHTML = "";
  const linhaTitulos = document.createElement("tr");
  titulos.forEach((titulo) => {
    const th = document.createElement("th");
    th.textContent = titulo;
    linhaTitulos.appendChild(th);
  });
  cabecalho.appendChild(linhaTitulos);

  corpo.innerHTML = "";
  if (registros.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = Math.max(titulos.length, 1);
    td.className = "tabela__vazio";
    td.textContent = "Nenhuma confirmação recebida ainda.";
    tr.appendChild(td);
    corpo.appendChild(tr);
  } else {
    registros.forEach((registro) => {
      const tr = document.createElement("tr");
      registro.forEach((valor) => {
        const td = document.createElement("td");
        td.textContent = valor;
        tr.appendChild(td);
      });
      corpo.appendChild(tr);
    });
  }

  total.textContent = `Total de respostas: ${registros.length}`;
  secaoLogin.hidden = true;
  secaoLista.hidden = false;
}

function baixarCSV() {
  const conteudo = linhas
    .map((linha) =>
      linha.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(";")
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "confirmacoes.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  loginErro.textContent = "";

  const usuario = document.getElementById("login-usuario").value.trim();
  const senha = document.getElementById("login-senha").value;

  if (!usuario || !senha) {
    loginErro.textContent = "Informe o login e a senha.";
    return;
  }

  const botao = formLogin.querySelector("button");
  botao.disabled = true;
  botao.textContent = "Entrando...";

  try {
    const dados = await buscarRespostas(usuario, senha);

    if (!dados.ok) {
      loginErro.textContent = dados.erro || "Login ou senha inválidos.";
      return;
    }

    linhas = dados.linhas;
    mostrarLista();
    formLogin.reset();
  } catch (falha) {
    loginErro.textContent = "Não foi possível conectar. Tente novamente.";
  } finally {
    botao.disabled = false;
    botao.textContent = "Entrar";
  }
});

botaoBaixar.addEventListener("click", baixarCSV);

botaoSair.addEventListener("click", () => {
  linhas = [];
  secaoLista.hidden = true;
  secaoLogin.hidden = false;
});

const form = document.getElementById("form-confirmar");
const erro = document.getElementById("erro");
const sucesso = document.getElementById("sucesso");
const selectSexo = document.getElementById("sexo");
const campoCalcado = document.getElementById("campo-calcado");
const inputCalcado = document.getElementById("calcado");
const campoAcompanhante = document.getElementById("campo-acompanhante");
const inputAcompanhante = document.getElementById("acompanhante");
const botaoEnviar = form.querySelector(".formulario__enviar");

function acompanhadoSelecionado() {
  const selecionado = form.querySelector('input[name="acompanhado"]:checked');
  return selecionado ? selecionado.value : "";
}

function atualizarCalcado() {
  const mostrar = selectSexo.value === "Feminino";
  campoCalcado.hidden = !mostrar;
  inputCalcado.required = mostrar;
  if (!mostrar) inputCalcado.value = "";
}

function atualizarAcompanhante() {
  const mostrar = acompanhadoSelecionado() === "sim";
  campoAcompanhante.hidden = !mostrar;
  inputAcompanhante.required = mostrar;
  if (!mostrar) inputAcompanhante.value = "";
}

selectSexo.addEventListener("change", atualizarCalcado);

form.querySelectorAll('input[name="acompanhado"]').forEach((radio) => {
  radio.addEventListener("change", atualizarAcompanhante);
});

async function salvarResposta(resposta) {
  await fetch(URL_PLANILHA, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(resposta)
  });
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  erro.textContent = "";

  const sexo = selectSexo.value;
  const nome = document.getElementById("nome").value.trim();
  const calcado = inputCalcado.value.trim();
  const comparecera = form.querySelector('input[name="comparecera"]:checked');
  const acompanhado = form.querySelector('input[name="acompanhado"]:checked');
  const acompanhante = inputAcompanhante.value.trim();

  if (!sexo) {
    erro.textContent = "Selecione o sexo.";
    return;
  }

  if (!nome) {
    erro.textContent = "Informe seu nome completo.";
    return;
  }

  if (sexo === "Feminino" && !calcado) {
    erro.textContent = "Informe o número do calçado.";
    return;
  }

  if (!comparecera) {
    erro.textContent = "Responda se você comparecerá.";
    return;
  }

  if (!acompanhado) {
    erro.textContent = "Responda se você virá acompanhado.";
    return;
  }

  if (acompanhado.value === "sim" && !acompanhante) {
    erro.textContent = "Informe o nome do acompanhante.";
    return;
  }

  const resposta = {
    sexo,
    nome,
    calcado: sexo === "Feminino" ? calcado : "",
    comparecera: comparecera.value === "sim" ? "Sim" : "Não",
    acompanhado: acompanhado.value === "sim" ? "Sim" : "Não",
    acompanhante: acompanhado.value === "sim" ? acompanhante : ""
  };

  botaoEnviar.disabled = true;
  botaoEnviar.textContent = "Enviando...";

  try {
    await salvarResposta(resposta);
    form.hidden = true;
    sucesso.hidden = false;
  } catch (falha) {
    erro.textContent = "Não foi possível enviar. Verifique sua conexão e tente novamente.";
    botaoEnviar.disabled = false;
    botaoEnviar.textContent = "Enviar";
  }
});

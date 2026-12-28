const NOME_ABA = "Respostas";
const LOGIN_ADMIN = "admin";
const SENHA_ADMIN = "admin";

function doGet(e) {
  const parametros = e.parameter;

  if (parametros.login !== LOGIN_ADMIN || parametros.senha !== SENHA_ADMIN) {
    return resposta({ ok: false, erro: "Login ou senha inválidos." });
  }

  const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOME_ABA);
  const valores = aba ? aba.getDataRange().getValues() : [];

  const linhas = valores.map((linha) =>
    linha.map((valor) =>
      valor instanceof Date
        ? Utilities.formatDate(valor, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm")
        : valor
    )
  );

  return resposta({ ok: true, linhas });
}

function doPost(e) {
  const dados = JSON.parse(e.postData.contents);
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let aba = planilha.getSheetByName(NOME_ABA);

  if (!aba) {
    aba = planilha.insertSheet(NOME_ABA);
  }

  if (aba.getLastRow() === 0) {
    aba.appendRow(["Data/Hora", "Nome completo", "Comparecerá", "Virá acompanhado", "Nome do acompanhante"]);
  }

  aba.appendRow([
    new Date(),
    dados.nome,
    dados.comparecera,
    dados.acompanhado,
    dados.acompanhante
  ]);

  return resposta({ ok: true });
}

function resposta(conteudo) {
  return ContentService
    .createTextOutput(JSON.stringify(conteudo))
    .setMimeType(ContentService.MimeType.JSON);
}

// ===== REGRAS DA LOJA (mude aqui) =====
var CUPOM = "HOOP10";
var DESCONTO_CUPOM = 0.10;   // 10%
var DESCONTO_PIX = 0.05;     // 5%
var FRETE_GRATIS_ACIMA_DE = 299;
var VALOR_FRETE = 29.9;

// ===== PRODUTOS (para adicionar um, copie um bloco) =====
var produtos = [
  {
    id: "af1",
    nome: "Nike Air Force 1 ’07 Low",
    categoria: "Cano baixo",
    cor: "Branco/Areia/Gum",
    preco: 799.9,
    precoAntigo: 899.9,
    foto: "foto-af1-low.jpg",
    etiqueta: "MAIS VENDIDO",
    tamanhos: [36, 37, 38, 39, 40, 41, 42, 43, 44],
    esgotados: [37, 44],
    descricao: "Couro texturizado, Air na entressola e sola gum. Um clássico para o dia a dia."
  },
  {
    id: "mid",
    nome: "Nike Air Force 1 Mid ’07",
    categoria: "Cano alto",
    cor: "Verde/Azul-marinho/Gum",
    preco: 899.9,
    precoAntigo: 999.9,
    foto: "foto-af1-mid.jpg",
    etiqueta: "NOVO",
    tamanhos: [38, 39, 40, 41, 42, 43, 44],
    esgotados: [40],
    descricao: "Cano médio com tira de velcro, couro em verde e azul-marinho e sola gum."
  }
];

// ===== O QUE ESTÁ ACONTECENDO NA PÁGINA =====
var carrinho = [];            // cada item: { id, tamanho, quantidade }
var favoritos = [];           // ids dos produtos favoritados
var cupomAplicado = false;
var produtoAberto = null;     // produto que está na janela
var tamanhoEscolhido = null;
var categoriaFiltrada = "";   // "" = todos
var formaPagamento = "pix";   // pix, cc (crédito), dc (débito) ou bo (boleto)


// ===== FUNÇÕES PEQUENAS =====
function pegar(id) {
  return document.getElementById(id);
}

// 1234.5 vira "R$ 1.234,50"
function dinheiro(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function acharProduto(id) {
  for (var i = 0; i < produtos.length; i++) {
    if (produtos[i].id == id) return produtos[i];
  }
}

// Mensagem rápida no pé da tela
function avisar(texto) {
  pegar("aviso").textContent = texto;
  pegar("aviso").classList.add("ativo");
  setTimeout(function () {
    pegar("aviso").classList.remove("ativo");
  }, 2400);
}

function abrirCarrinho() {
  pegar("carrinho").classList.add("ativo");
  pegar("fundo-escuro").classList.add("ativo");
}

function fecharCarrinho() {
  pegar("carrinho").classList.remove("ativo");
  pegar("fundo-escuro").classList.remove("ativo");
}

function abrirJanela(html) {
  pegar("janela").innerHTML = html;
  pegar("janela").classList.add("ativa");
  pegar("fundo-escuro").classList.add("ativo");
}

function fecharJanela() {
  pegar("janela").classList.remove("ativa");
  pegar("fundo-escuro").classList.remove("ativo");
}


// ===== CATÁLOGO =====
function mostrarProdutos() {
  var busca = pegar("busca").value.toLowerCase();
  var html = "";

  for (var i = 0; i < produtos.length; i++) {
    var p = produtos[i];

    // pula o produto se não combinar com o filtro ou com a busca
    if (categoriaFiltrada != "" && p.categoria != categoriaFiltrada) continue;
    if (p.nome.toLowerCase().indexOf(busca) == -1) continue;

    var coracao = favoritos.indexOf(p.id) >= 0 ? "♥" : "♡";

    html += `
      <div class="cartao-produto">
        <span class="etiqueta">${p.etiqueta}</span>
        <button class="botao-favorito" onclick="favoritar('${p.id}')">${coracao}</button>
        <div class="foto-produto" onclick="abrirProduto('${p.id}')">
          <img src="${p.foto}" alt="${p.nome}">
        </div>
        <div class="info-produto">
          <small>${p.categoria}</small>
          <h3>${p.nome}</h3>
          <div class="preco"><b>${dinheiro(p.preco)}</b> <s>${dinheiro(p.precoAntigo)}</s></div>
          <div class="texto-pequeno">10x de ${dinheiro(p.preco / 10)} sem juros</div>
          <button class="botao botao--cheio" style="margin-top:12px" onclick="abrirProduto('${p.id}')">Ver produto</button>
        </div>
      </div>`;
  }

  if (html == "") html = "<p>Nenhum produto encontrado.</p>";
  pegar("lista-produtos").innerHTML = html;
  pegar("contagem-favoritos").textContent = favoritos.length;
}

function favoritar(id) {
  var posicao = favoritos.indexOf(id);
  if (posicao >= 0) {
    favoritos.splice(posicao, 1);      // já era favorito: remove
  } else {
    favoritos.push(id);
    avisar("Adicionado aos favoritos");
  }
  mostrarProdutos();
}


// ===== JANELA DO PRODUTO =====
function abrirProduto(id) {
  produtoAberto = acharProduto(id);
  tamanhoEscolhido = null;
  desenharProduto();
}

function desenharProduto() {
  var p = produtoAberto;
  var botoesTamanho = "";

  for (var i = 0; i < p.tamanhos.length; i++) {
    var t = p.tamanhos[i];
    var esgotado = p.esgotados.indexOf(t) >= 0 ? "disabled" : "";
    botoesTamanho += `<button aria-pressed="${t == tamanhoEscolhido}" ${esgotado}
      onclick="tamanhoEscolhido=${t}; desenharProduto()">${t}</button>`;
  }

  abrirJanela(`
    <div class="topo-janela">
      <span class="estrelas">★★★★★</span>
      <button class="botao-fechar" onclick="fecharJanela()">×</button>
    </div>
    <div class="janela-colunas">
      <div class="foto-produto"><img src="${p.foto}" alt="${p.nome}"></div>
      <div>
        <small>${p.categoria}</small>
        <h2 style="font-size:28px">${p.nome}</h2>
        <div class="preco"><b style="font-size:28px">${dinheiro(p.preco)}</b> <s>${dinheiro(p.precoAntigo)}</s></div>
        <div class="texto-pequeno">ou 10x de ${dinheiro(p.preco / 10)} sem juros · Pix: ${dinheiro(p.preco * (1 - DESCONTO_PIX))}</div>
        <p>${p.descricao}</p>
        <div class="opcao"><h4>Cor: ${p.cor}</h4></div>
        <div class="opcao"><h4>Tamanho (BR)</h4><div class="tamanhos">${botoesTamanho}</div></div>
        <button class="botao botao--cheio" onclick="adicionarAoCarrinho()">Adicionar ao carrinho</button>
      </div>
    </div>`);
}


// ===== CARRINHO =====
function adicionarAoCarrinho() {
  if (tamanhoEscolhido == null) {
    avisar("Selecione um tamanho");
    return;
  }

  // se já existe no carrinho, só aumenta a quantidade
  var achou = false;
  for (var i = 0; i < carrinho.length; i++) {
    if (carrinho[i].id == produtoAberto.id && carrinho[i].tamanho == tamanhoEscolhido) {
      carrinho[i].quantidade++;
      achou = true;
    }
  }
  if (!achou) {
    carrinho.push({ id: produtoAberto.id, tamanho: tamanhoEscolhido, quantidade: 1 });
  }

  fecharJanela();
  mostrarCarrinho();
  abrirCarrinho();
}

function mudarQuantidade(posicao, mudanca) {
  carrinho[posicao].quantidade += mudanca;
  if (carrinho[posicao].quantidade < 1) {
    carrinho.splice(posicao, 1);       // zerou: remove do carrinho
  }
  mostrarCarrinho();
}

// Soma tudo: subtotal, desconto do cupom, frete e total
function calcularTotais() {
  var subtotal = 0;
  for (var i = 0; i < carrinho.length; i++) {
    subtotal += carrinho[i].quantidade * acharProduto(carrinho[i].id).preco;
  }

  var desconto = cupomAplicado ? subtotal * DESCONTO_CUPOM : 0;
  var frete = subtotal >= FRETE_GRATIS_ACIMA_DE ? 0 : VALOR_FRETE;

  return { subtotal: subtotal, desconto: desconto, frete: frete, total: subtotal - desconto + frete };
}

function mostrarCarrinho() {
  var itens = "";
  var quantidadeTotal = 0;

  for (var i = 0; i < carrinho.length; i++) {
    var item = carrinho[i];
    var p = acharProduto(item.id);
    quantidadeTotal += item.quantidade;

    itens += `
      <div class="item-carrinho">
        <div class="miniatura"><img src="${p.foto}" alt="${p.nome}"></div>
        <div class="dados-item">
          <b>${p.nome}</b><br>Tam. ${item.tamanho}<br>${dinheiro(p.preco)}
        </div>
        <div>
          <button onclick="mudarQuantidade(${i}, -1)">−</button> ${item.quantidade}
          <button onclick="mudarQuantidade(${i}, 1)">+</button>
        </div>
      </div>`;
  }

  pegar("contagem-carrinho").textContent = quantidadeTotal;
  pegar("itens-carrinho").innerHTML = itens || "<p>Seu carrinho está vazio.</p>";

  if (quantidadeTotal == 0) {
    pegar("rodape-carrinho").innerHTML = "";
    return;
  }

  var t = calcularTotais();
  var linhaCupom = cupomAplicado
    ? `<div class="linha-resumo"><span>Cupom ${CUPOM}</span><b>−${dinheiro(t.desconto)}</b></div>`
    : "";

  pegar("rodape-carrinho").innerHTML = `
    <form class="formulario-linha" onsubmit="return aplicarCupom(event)">
      <input id="campo-cupom" placeholder="Cupom de desconto">
      <button class="botao-pequeno">Aplicar</button>
    </form>
    <div class="linha-resumo"><span>Subtotal</span><b>${dinheiro(t.subtotal)}</b></div>
    ${linhaCupom}
    <div class="linha-resumo"><span>Frete</span><b>${t.frete == 0 ? "Grátis" : dinheiro(t.frete)}</b></div>
    <div class="linha-resumo"><span>Total no Pix (−5%)</span><b>${dinheiro(t.total * (1 - DESCONTO_PIX))}</b></div>
    <div class="texto-pequeno">ou ${dinheiro(t.total)} em até 10x sem juros</div>
    <button class="botao botao--cheio" style="margin-top:12px" onclick="abrirPagamento()">Finalizar compra</button>`;
}

function aplicarCupom(evento) {
  evento.preventDefault();   // não deixa a página recarregar
  var digitado = pegar("campo-cupom").value.trim().toUpperCase();

  if (digitado == CUPOM) {
    cupomAplicado = true;
    avisar("Cupom aplicado: 10% off");
    mostrarCarrinho();
  } else {
    avisar("Cupom inválido");
  }
  return false;
}


// ===== PAGAMENTO =====
function abrirPagamento() {
  fecharCarrinho();
  formaPagamento = "pix";
  desenharPagamento();
}

function escolherForma(forma) {
  formaPagamento = forma;
  desenharPagamento();
}

function desenharPagamento() {
  var t = calcularTotais();
  var totalAPagar = formaPagamento == "pix" ? t.total * (1 - DESCONTO_PIX) : t.total;

  // Botões das formas de pagamento
  var formas = [["pix", "Pix · −5%"], ["cc", "Cartão de crédito"], ["dc", "Cartão de débito"], ["bo", "Boleto"]];
  var botoesForma = "";
  for (var i = 0; i < formas.length; i++) {
    botoesForma += `<button class="filtro" aria-pressed="${formas[i][0] == formaPagamento}"
      onclick="escolherForma('${formas[i][0]}')">${formas[i][1]}</button>`;
  }

  // O que aparece embaixo muda conforme a forma escolhida
  var detalhes = "";
  if (formaPagamento == "pix") {
    detalhes = "<p class='texto-pequeno'>Com Pix você ganha 5% de desconto. O código aparece ao confirmar o pedido.</p>";
  } else if (formaPagamento == "bo") {
    detalhes = "<p class='texto-pequeno'>O boleto vence em 3 dias. O pedido é liberado após a compensação.</p>";
  } else {
    var parcelas = "";
    if (formaPagamento == "cc") {
      parcelas = "<select id='campo-parcelas'>";
      for (var n = 1; n <= 10; n++) {
        parcelas += "<option>" + n + "x de " + dinheiro(t.total / n) + " sem juros</option>";
      }
      parcelas += "</select>";
    }
    detalhes = `
      <div class="campos-cartao">
        <input id="cartao-numero" placeholder="Número do cartão" maxlength="16" inputmode="numeric">
        <input id="cartao-nome" placeholder="Nome como no cartão">
        <div class="campos-duplos">
          <input id="cartao-validade" placeholder="MM/AA" maxlength="5">
          <input id="cartao-cvv" placeholder="CVV" maxlength="4" inputmode="numeric">
        </div>
        ${parcelas}
        <p class="texto-pequeno" style="margin:0">Demonstração: não digite dados reais de cartão.</p>
      </div>`;
  }

  // Resumo do pedido
  var resumo = "";
  for (var j = 0; j < carrinho.length; j++) {
    var p = acharProduto(carrinho[j].id);
    resumo += `<div class="linha-resumo"><span>${carrinho[j].quantidade}× ${p.nome} (${carrinho[j].tamanho})</span><b>${dinheiro(carrinho[j].quantidade * p.preco)}</b></div>`;
  }

  abrirJanela(`
    <div class="topo-janela">
      <h2 style="margin:0;font-size:26px">Pagamento</h2>
      <button class="botao-fechar" onclick="fecharJanela()">×</button>
    </div>
    <div class="janela-colunas">
      <div>
        <div class="opcao"><h4>Forma de pagamento</h4><div class="formas-pagamento">${botoesForma}</div></div>
        ${detalhes}
        <button class="botao botao--cheio" style="margin-top:14px" onclick="confirmarPedido()">Confirmar pedido · ${dinheiro(totalAPagar)}</button>
      </div>
      <div class="cartao">
        <h3 style="margin-top:0">Resumo do pedido</h3>
        ${resumo}
        <div class="linha-resumo"><span>Subtotal</span><b>${dinheiro(t.subtotal)}</b></div>
        <div class="linha-resumo"><span>Desconto (cupom e Pix)</span><b>−${dinheiro(t.subtotal + t.frete - totalAPagar)}</b></div>
        <div class="linha-resumo"><span>Frete</span><b>${t.frete == 0 ? "Grátis" : dinheiro(t.frete)}</b></div>
        <div class="linha-resumo" style="font-size:18px"><span>Total</span><b>${dinheiro(totalAPagar)}</b></div>
      </div>
    </div>`);
}

function confirmarPedido() {
  // Cartão: confere se os campos foram preenchidos
  if (formaPagamento == "cc" || formaPagamento == "dc") {
    var preenchido = pegar("cartao-numero").value.length >= 13 &&
                     pegar("cartao-nome").value != "" &&
                     pegar("cartao-validade").value.length == 5 &&
                     pegar("cartao-cvv").value.length >= 3;
    if (!preenchido) {
      avisar("Preencha todos os dados do cartão");
      return;
    }
  }

  var t = calcularTotais();
  var totalAPagar = formaPagamento == "pix" ? t.total * (1 - DESCONTO_PIX) : t.total;
  var numeroPedido = "HE" + Math.floor(100000 + Math.random() * 900000);
  var mensagem = "";

  if (formaPagamento == "pix") {
    mensagem = `<p>Pague <b>${dinheiro(totalAPagar)}</b> com Pix. Código copia e cola (demonstração):</p>
      <span class="codigo-copia">00020126580014br.gov.bcb.pix-${numeroPedido}</span>`;
  } else if (formaPagamento == "bo") {
    var vencimento = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR");
    mensagem = `<p>Boleto de <b>${dinheiro(totalAPagar)}</b> com vencimento em <b>${vencimento}</b>.</p>
      <span class="codigo-copia">34191.79001 01043.510047 91020.150008 1 ${numeroPedido}</span>`;
  } else {
    mensagem = `<p>Pagamento de <b>${dinheiro(totalAPagar)}</b> aprovado.</p>`;
  }

  // Esvazia o carrinho e mostra a tela final
  carrinho = [];
  cupomAplicado = false;
  mostrarCarrinho();

  abrirJanela(`
    <div class="topo-janela">
      <h2 style="margin:0;font-size:26px">Pedido ${numeroPedido} recebido ✓</h2>
      <button class="botao-fechar" onclick="fecharJanela()">×</button>
    </div>
    ${mensagem}
    <p class="texto-pequeno">Demonstração: nenhum pagamento real foi processado.</p>
    <button class="botao botao--cheio" onclick="fecharJanela()">Voltar à loja</button>`);
}


// ===== FRETE, CONTADOR E OUTROS =====

// Simulação de parcelas (seção "Formas de pagamento")
function mostrarParcelas() {
  var html = "";
  var numeros = [1, 2, 3, 6, 10];
  for (var i = 0; i < numeros.length; i++) {
    html += "<div><b>" + numeros[i] + "x</b>" + dinheiro(899.9 / numeros[i]) + "</div>";
  }
  pegar("lista-parcelas").innerHTML = html;
}

// Contador até a meia-noite
function atualizarContador() {
  var agora = new Date();
  var fimDoDia = new Date();
  fimDoDia.setHours(23, 59, 59);

  var segundos = Math.floor((fimDoDia - agora) / 1000);
  if (segundos < 0) segundos = 0;

  pegar("contador-horas").textContent = String(Math.floor(segundos / 3600)).padStart(2, "0");
  pegar("contador-minutos").textContent = String(Math.floor(segundos % 3600 / 60)).padStart(2, "0");
  pegar("contador-segundos").textContent = String(segundos % 60).padStart(2, "0");
}

// Frete por CEP (estimativa de demonstração)
pegar("form-frete").onsubmit = function (evento) {
  evento.preventDefault();
  var cep = pegar("campo-cep").value.replace(/\D/g, "");

  if (cep.length != 8) {
    pegar("resultado-frete").textContent = "Digite um CEP válido com 8 números.";
    return;
  }

  var primeiroDigito = Number(cep[0]);
  var dias = primeiroDigito < 4 ? 2 : primeiroDigito < 7 ? 4 : 6;
  pegar("resultado-frete").innerHTML =
    "Entrega em <b>" + dias + " a " + (dias + 2) + " dias úteis</b>. Frete grátis acima de R$ 299. Estimativa de demonstração.";
};

pegar("form-newsletter").onsubmit = function (evento) {
  evento.preventDefault();
  avisar("Cupom " + CUPOM + " enviado! Confira seu e-mail.");
  evento.target.reset();
};

// Filtros (Todos / Cano baixo / Cano alto)
pegar("filtros").onclick = function (evento) {
  var categoria = evento.target.getAttribute("data-categoria");
  if (categoria == null) return;       // clicou na busca, não em um filtro

  categoriaFiltrada = categoria;
  var botoes = pegar("filtros").querySelectorAll(".filtro");
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].setAttribute("aria-pressed", botoes[i] == evento.target);
  }
  mostrarProdutos();
};

pegar("busca").oninput = mostrarProdutos;

pegar("botao-favoritos").onclick = function () {
  if (favoritos.length == 0) {
    avisar("Nenhum favorito ainda");
  } else {
    avisar(favoritos.length + " favorito(s): toque no ♥ para remover");
    pegar("lista-produtos").scrollIntoView();
  }
};

pegar("botao-carrinho").onclick = abrirCarrinho;
pegar("fechar-carrinho").onclick = fecharCarrinho;
pegar("fundo-escuro").onclick = function () {
  fecharCarrinho();
  fecharJanela();
};
pegar("aceitar-cookies").onclick = function () {
  pegar("aviso-cookies").style.display = "none";
};


// ===== QUANDO A PÁGINA ABRE =====
pegar("foto-hero").src = produtos[0].foto;
pegar("foto-af1").src = produtos[0].foto;
pegar("foto-mid").src = produtos[1].foto;

mostrarProdutos();
mostrarCarrinho();
mostrarParcelas();
atualizarContador();
setInterval(atualizarContador, 1000);

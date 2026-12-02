/* ==========================================================
   HOOP ELITE — Funcionalidades do site
   Organização:
   1. Configurações (cupom, descontos, frete)
   2. Produtos
   3. Estado da loja (carrinho, favoritos...)
   4. Funções de apoio
   5. Catálogo e janela do produto
   6. Carrinho
   7. Pagamento
   8. Frete, contador, newsletter e outros
   9. Início
   ========================================================== */


/* ---------- 1. CONFIGURAÇÕES ----------
   Mude os valores aqui para ajustar as regras da loja. */
const CUPOM = "HOOP10";
const DESCONTO_CUPOM = 0.10;        // 10% de desconto com o cupom
const DESCONTO_PIX = 0.05;          // 5% de desconto no Pix
const FRETE_GRATIS_ACIMA_DE = 299;  // em reais
const VALOR_FRETE = 29.9;           // frete cobrado abaixo do valor acima
const PARCELA_MINIMA = 50;          // valor mínimo de cada parcela no cartão
const MAXIMO_PARCELAS = 10;


/* ---------- 2. PRODUTOS ----------
   Para adicionar um produto, copie um bloco abaixo, mude os dados
   e coloque a foto na pasta (e em FOTOS). */
const FOTOS = {
  af1: "foto-af1-low.jpg",
  mid: "foto-af1-mid.jpg"
};

const PRODUTOS = [
  {
    id: "af1",
    nome: "Nike Air Force 1 ’07 Low",
    categoria: "Cano baixo",
    preco: 799.9,
    precoAntigo: 899.9,
    foto: "af1",
    etiqueta: "MAIS VENDIDO",
    cores: [{ nome: "Branco/Areia/Gum" }],
    tamanhos: [36, 37, 38, 39, 40, 41, 42, 43, 44],
    esgotados: [37, 44],
    descricao: "Couro texturizado, Air na entressola e sola gum. Um clássico para o dia a dia."
  },
  {
    id: "mid",
    nome: "Nike Air Force 1 Mid ’07",
    categoria: "Cano alto",
    preco: 899.9,
    precoAntigo: 999.9,
    foto: "mid",
    etiqueta: "NOVO",
    cores: [{ nome: "Verde/Azul-marinho/Gum" }],
    tamanhos: [38, 39, 40, 41, 42, 43, 44],
    esgotados: [40],
    descricao: "Cano médio com tira de velcro, couro em verde e azul-marinho e sola gum. Estilo e apoio no tornozelo."
  }
];


/* ---------- 3. ESTADO DA LOJA ----------
   Variáveis que guardam o que está acontecendo na página. */
let carrinho = [];                 // itens: { produtoId, cor, tamanho, quantidade }
let favoritos = [];                // ids dos produtos favoritados
let cupomAplicado = false;
let produtoAtual = null;           // produto aberto na janela
let corEscolhida = 0;
let tamanhoEscolhido = null;
let filtroCategoria = "";          // "" = todos
let formaPagamento = "pix";        // pix | cc | dc | bo
let codigoGerado = "";             // código Pix ou do boleto (para copiar)


/* ---------- 4. FUNÇÕES DE APOIO ---------- */

// Atalho para pegar um elemento pelo id
function pegar(id) {
  return document.getElementById(id);
}

// Formata um número como dinheiro: 1234.5 -> "R$ 1.234,50"
function formatarReal(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function buscarProduto(id) {
  return PRODUTOS.find(produto => produto.id === id);
}

function htmlFoto(produto) {
  return `<img src="${FOTOS[produto.foto]}" alt="${produto.nome}">`;
}

// Mostra uma mensagem rápida na parte de baixo da tela
function mostrarAviso(texto) {
  const aviso = pegar("aviso");
  aviso.textContent = texto;
  aviso.classList.add("ativo");
  setTimeout(() => aviso.classList.remove("ativo"), 2400);
}

function mostrarFundoEscuro(ligado) {
  pegar("fundo-escuro").classList.toggle("ativo", ligado);
}

function abrirCarrinho(aberto) {
  pegar("carrinho").classList.toggle("ativo", aberto);
  const janelaAberta = pegar("janela").classList.contains("ativa");
  mostrarFundoEscuro(aberto || janelaAberta);
}

function abrirJanela(html) {
  pegar("janela").innerHTML = html;
  pegar("janela").classList.add("ativa");
  mostrarFundoEscuro(true);
}

function fecharJanela() {
  pegar("janela").classList.remove("ativa");
  mostrarFundoEscuro(false);
}

// Copia um texto para a área de transferência
function copiarTexto(texto) {
  const copiou = () => mostrarAviso("Código copiado");
  const falhou = () => mostrarAviso("Copie o código manualmente");
  try {
    navigator.clipboard.writeText(texto).then(copiou, falhou);
  } catch (erro) {
    falhou();
  }
}


/* ---------- 5. CATÁLOGO E JANELA DO PRODUTO ---------- */

// Desenha os cartões de produto, respeitando filtro e busca
function desenharProdutos() {
  const busca = pegar("busca").value.toLowerCase();

  const visiveis = PRODUTOS.filter(produto => {
    const passaNoFiltro = !filtroCategoria || produto.categoria === filtroCategoria;
    const passaNaBusca = produto.nome.toLowerCase().includes(busca);
    return passaNoFiltro && passaNaBusca;
  });

  const html = visiveis.map(produto => `
    <div class="cartao-produto">
      ${produto.etiqueta ? `<span class="etiqueta">${produto.etiqueta}</span>` : ""}
      <button class="botao-favorito" aria-label="Favoritar" onclick="alternarFavorito('${produto.id}')">
        ${favoritos.includes(produto.id) ? "♥" : "♡"}
      </button>
      <div class="foto-produto" onclick="abrirProduto('${produto.id}')">${htmlFoto(produto)}</div>
      <div class="info-produto">
        <small>${produto.categoria}</small>
        <h3>${produto.nome}</h3>
        <div class="preco"><b>${formatarReal(produto.preco)}</b><s>${formatarReal(produto.precoAntigo)}</s></div>
        <div class="texto-pequeno">10x de ${formatarReal(produto.preco / 10)} sem juros</div>
        <button class="botao botao--cheio" style="margin-top:12px" onclick="abrirProduto('${produto.id}')">Ver produto</button>
      </div>
    </div>`).join("");

  pegar("lista-produtos").innerHTML = html || '<p class="subtitulo">Nenhum produto encontrado.</p>';
  pegar("contagem-favoritos").textContent = favoritos.length;
}

function alternarFavorito(id) {
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter(favorito => favorito !== id);
  } else {
    favoritos.push(id);
    mostrarAviso("Adicionado aos favoritos");
  }
  desenharProdutos();
}

// Abre a janela com os detalhes do produto
function abrirProduto(id) {
  produtoAtual = buscarProduto(id);
  corEscolhida = 0;
  tamanhoEscolhido = null;
  desenharJanelaProduto();
}

function desenharJanelaProduto() {
  const p = produtoAtual;

  // Bolinhas de cor (só aparecem se o produto tiver mais de uma cor)
  const bolinhasDeCor = p.cores.length > 1
    ? p.cores.map((cor, indice) => `
        <button aria-label="${cor.nome}" aria-pressed="${indice === corEscolhida}"
          style="background:linear-gradient(135deg,${cor.a} 50%,${cor.b} 50%)"
          onclick="corEscolhida=${indice};desenharJanelaProduto()"></button>`).join("")
    : "";

  // Botões de tamanho (os esgotados ficam desativados)
  const botoesDeTamanho = p.tamanhos.map(tamanho => `
    <button aria-pressed="${tamanhoEscolhido === tamanho}"
      ${p.esgotados.includes(tamanho) ? "disabled" : ""}
      onclick="tamanhoEscolhido=${tamanho};desenharJanelaProduto()">${tamanho}</button>`).join("");

  abrirJanela(`
    <div class="topo-janela">
      <span class="estrelas">★★★★★</span>
      <button class="botao-fechar" onclick="fecharJanela()" aria-label="Fechar">×</button>
    </div>
    <div class="janela-colunas">
      <div class="foto-produto">${htmlFoto(p)}</div>
      <div>
        <small>${p.categoria}</small>
        <h2 style="font-size:28px">${p.nome}</h2>
        <div class="preco"><b style="font-size:28px">${formatarReal(p.preco)}</b><s>${formatarReal(p.precoAntigo)}</s></div>
        <div class="texto-pequeno">ou 10x de ${formatarReal(p.preco / 10)} sem juros · Pix: ${formatarReal(p.preco * (1 - DESCONTO_PIX))}</div>
        <p style="color:var(--cor-texto-suave)">${p.descricao}</p>

        <div class="opcao"><h4>Cor: ${p.cores[corEscolhida].nome}</h4><div class="cores">${bolinhasDeCor}</div></div>
        <div class="opcao"><h4>Tamanho (BR)</h4><div class="tamanhos">${botoesDeTamanho}</div></div>

        <button class="botao botao--cheio" onclick="adicionarAoCarrinho()">Adicionar ao carrinho</button>
        <div class="texto-pequeno">Envio em até 24h úteis · Troca grátis em 30 dias</div>
      </div>
    </div>`);
}


/* ---------- 6. CARRINHO ---------- */

function adicionarAoCarrinho() {
  if (!tamanhoEscolhido) {
    mostrarAviso("Selecione um tamanho");
    return;
  }

  // Se o mesmo produto/cor/tamanho já está no carrinho, só aumenta a quantidade
  const itemExistente = carrinho.find(item =>
    item.produtoId === produtoAtual.id && item.cor === corEscolhida && item.tamanho === tamanhoEscolhido);

  if (itemExistente) {
    itemExistente.quantidade++;
  } else {
    carrinho.push({ produtoId: produtoAtual.id, cor: corEscolhida, tamanho: tamanhoEscolhido, quantidade: 1 });
  }

  fecharJanela();
  desenharCarrinho();
  abrirCarrinho(true);
}

function mudarQuantidade(posicao, variacao) {
  carrinho[posicao].quantidade += variacao;
  if (carrinho[posicao].quantidade < 1) carrinho.splice(posicao, 1);  // remove se zerar
  desenharCarrinho();
}

// Calcula subtotal, desconto, frete e total do carrinho
function calcularTotais() {
  const subtotal = carrinho.reduce((soma, item) => soma + item.quantidade * buscarProduto(item.produtoId).preco, 0);
  const desconto = cupomAplicado ? subtotal * DESCONTO_CUPOM : 0;
  const frete = subtotal >= FRETE_GRATIS_ACIMA_DE ? 0 : VALOR_FRETE;
  return { subtotal, desconto, frete, total: subtotal - desconto + frete };
}

function desenharCarrinho() {
  const quantidadeTotal = carrinho.reduce((soma, item) => soma + item.quantidade, 0);
  pegar("contagem-carrinho").textContent = quantidadeTotal;

  const itensHtml = carrinho.map((item, posicao) => {
    const produto = buscarProduto(item.produtoId);
    return `
      <div class="item-carrinho">
        <div class="miniatura">${htmlFoto(produto)}</div>
        <div class="dados-item">
          <b>${produto.nome}</b><br>${produto.cores[item.cor].nome} · Tam. ${item.tamanho}<br>${formatarReal(produto.preco)}
        </div>
        <div>
          <button onclick="mudarQuantidade(${posicao},-1)">−</button> ${item.quantidade}
          <button onclick="mudarQuantidade(${posicao},1)">+</button>
        </div>
      </div>`;
  }).join("");

  pegar("itens-carrinho").innerHTML = itensHtml || '<p style="color:var(--cor-texto-suave)">Seu carrinho está vazio.</p>';

  if (quantidadeTotal === 0) {
    pegar("rodape-carrinho").innerHTML = "";
    return;
  }

  const t = calcularTotais();
  pegar("rodape-carrinho").innerHTML = `
    <form class="formulario-linha" onsubmit="return aplicarCupom(event)">
      <input id="campo-cupom" placeholder="Cupom de desconto" aria-label="Cupom">
      <button class="botao-pequeno">Aplicar</button>
    </form>
    <div class="linha-resumo"><span>Subtotal</span><b>${formatarReal(t.subtotal)}</b></div>
    ${cupomAplicado ? `<div class="linha-resumo"><span>Cupom ${CUPOM}</span><b>−${formatarReal(t.desconto)}</b></div>` : ""}
    <div class="linha-resumo"><span>Frete</span><b>${t.frete ? formatarReal(t.frete) : "Grátis"}</b></div>
    <div class="linha-resumo"><span>Total (Pix −5%)</span><b>${formatarReal(t.total * (1 - DESCONTO_PIX))}</b></div>
    <div class="texto-pequeno">ou ${formatarReal(t.total)} em até 10x sem juros</div>
    <button class="botao botao--cheio" style="margin-top:12px" onclick="abrirPagamento()">Finalizar compra</button>`;
}

function aplicarCupom(evento) {
  evento.preventDefault();
  const digitado = pegar("campo-cupom").value.trim().toUpperCase();

  if (digitado === CUPOM) {
    cupomAplicado = true;
    mostrarAviso("Cupom aplicado: 10% off");
    desenharCarrinho();
  } else {
    mostrarAviso("Cupom inválido");
  }
  return false;  // impede a página de recarregar
}


/* ---------- 7. PAGAMENTO ---------- */

function abrirPagamento() {
  abrirCarrinho(false);
  formaPagamento = "pix";
  desenharPagamento();
}

// Desenha uma "imagem" de QR Code só para demonstração (não é um QR real)
function gerarQrFalso() {
  let quadrados = "";
  let semente = 7;
  for (let i = 0; i < 21 * 21; i++) {
    semente = (semente * 9301 + 49297) % 233280;
    quadrados += `<i${semente % 2 ? ' class="preto"' : ""}></i>`;
  }
  return quadrados;
}

// Tela de escolha da forma de pagamento + resumo do pedido
function desenharPagamento() {
  const t = calcularTotais();
  const descontoPix = formaPagamento === "pix" ? t.total * DESCONTO_PIX : 0;
  const totalAPagar = t.total - descontoPix;

  const nomes = { pix: "Pix", cc: "Cartão de crédito", dc: "Cartão de débito", bo: "Boleto" };
  const botoesDeForma = Object.keys(nomes).map(chave => `
    <button class="filtro" aria-pressed="${formaPagamento === chave}"
      onclick="formaPagamento='${chave}';desenharPagamento()">
      ${nomes[chave]}${chave === "pix" ? " · −5%" : ""}
    </button>`).join("");

  // Conteúdo muda conforme a forma escolhida
  let detalhes = "";
  if (formaPagamento === "pix") {
    detalhes = `<p class="texto-pequeno">Com Pix você ganha 5% de desconto e a aprovação é imediata. O QR Code aparece ao confirmar o pedido.</p>`;
  } else if (formaPagamento === "bo") {
    detalhes = `<p class="texto-pequeno">O boleto vence em 3 dias. O pedido é liberado após a compensação, em 1 a 2 dias úteis.</p>`;
  } else {
    // Cartão de crédito ou débito
    let opcoesParcelas = "";
    if (formaPagamento === "cc") {
      const maximo = Math.min(MAXIMO_PARCELAS, Math.max(1, Math.floor(t.total / PARCELA_MINIMA)));
      for (let n = 1; n <= maximo; n++) {
        opcoesParcelas += `<option>${n}x de ${formatarReal(t.total / n)} sem juros</option>`;
      }
      opcoesParcelas = `<select id="campo-parcelas" aria-label="Parcelas">${opcoesParcelas}</select>`;
    }
    detalhes = `
      <div class="campos-cartao">
        <input id="cartao-numero" inputmode="numeric" placeholder="Número do cartão" autocomplete="off">
        <input id="cartao-nome" placeholder="Nome como no cartão" autocomplete="off">
        <div class="campos-duplos">
          <input id="cartao-validade" inputmode="numeric" placeholder="MM/AA" autocomplete="off">
          <input id="cartao-cvv" inputmode="numeric" placeholder="CVV" maxlength="4" autocomplete="off">
        </div>
        ${opcoesParcelas}
        <p class="texto-pequeno" style="margin:0">Demonstração: não digite dados reais de cartão.</p>
      </div>`;
  }

  const itensDoResumo = carrinho.map(item => {
    const produto = buscarProduto(item.produtoId);
    return `<div class="linha-resumo"><span>${item.quantidade}× ${produto.nome} (${item.tamanho})</span><b>${formatarReal(item.quantidade * produto.preco)}</b></div>`;
  }).join("");

  abrirJanela(`
    <div class="topo-janela">
      <h2 style="margin:0;font-size:26px">Pagamento</h2>
      <button class="botao-fechar" onclick="fecharJanela()" aria-label="Fechar">×</button>
    </div>
    <div class="janela-colunas">
      <div>
        <div class="opcao"><h4>Forma de pagamento</h4><div class="formas-pagamento">${botoesDeForma}</div></div>
        ${detalhes}
        <button class="botao botao--cheio" style="margin-top:14px" onclick="confirmarPedido()">Confirmar pedido · ${formatarReal(totalAPagar)}</button>
      </div>
      <div class="cartao">
        <h3 style="margin-top:0">Resumo do pedido</h3>
        ${itensDoResumo}
        <div class="linha-resumo"><span>Subtotal</span><b>${formatarReal(t.subtotal)}</b></div>
        ${t.desconto ? `<div class="linha-resumo"><span>Cupom ${CUPOM}</span><b>−${formatarReal(t.desconto)}</b></div>` : ""}
        <div class="linha-resumo"><span>Frete</span><b>${t.frete ? formatarReal(t.frete) : "Grátis"}</b></div>
        ${descontoPix ? `<div class="linha-resumo"><span>Desconto Pix</span><b>−${formatarReal(descontoPix)}</b></div>` : ""}
        <div class="linha-resumo" style="font-size:18px;border-top:1px solid var(--cor-borda);margin-top:6px;padding-top:10px"><span>Total</span><b>${formatarReal(totalAPagar)}</b></div>
      </div>
    </div>`);

  prepararCamposDoCartao();
}

// Formata automaticamente número, validade e CVV enquanto a pessoa digita
function prepararCamposDoCartao() {
  if (!pegar("cartao-numero")) return;  // só existe no cartão

  pegar("cartao-numero").oninput = function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  };
  pegar("cartao-validade").oninput = function () {
    const digitos = this.value.replace(/\D/g, "").slice(0, 4);
    this.value = digitos.length > 2 ? digitos.slice(0, 2) + "/" + digitos.slice(2) : digitos;
  };
  pegar("cartao-cvv").oninput = function () {
    this.value = this.value.replace(/\D/g, "");
  };
}

// Valida (no caso do cartão), mostra a tela final e esvazia o carrinho
function confirmarPedido() {
  const pagandoComCartao = formaPagamento === "cc" || formaPagamento === "dc";

  if (pagandoComCartao) {
    const cartaoCompleto =
      pegar("cartao-numero").value.length >= 19 &&
      pegar("cartao-nome").value.trim() &&
      pegar("cartao-validade").value.length >= 5 &&
      pegar("cartao-cvv").value.length >= 3;
    if (!cartaoCompleto) {
      mostrarAviso("Preencha todos os dados do cartão");
      return;
    }
  }

  const t = calcularTotais();
  const totalAPagar = formaPagamento === "pix" ? t.total * (1 - DESCONTO_PIX) : t.total;
  const parcelas = formaPagamento === "cc" ? pegar("campo-parcelas").value : "";
  const numeroPedido = "HE" + (100000 + Math.floor(Math.random() * 900000));

  let instrucoes = "";
  if (formaPagamento === "pix") {
    codigoGerado = `00020126580014br.gov.bcb.pix0136demo-${numeroPedido.toLowerCase()}5204000053039865802BR`;
    instrucoes = `
      <p>Pague <b>${formatarReal(totalAPagar)}</b> com Pix em até 30 minutos.</p>
      <div class="qrcode">${gerarQrFalso()}</div>
      <span class="codigo-copia">${codigoGerado}</span>
      <p><button class="botao-pequeno" onclick="copiarTexto(codigoGerado)">Copiar código Pix</button></p>`;
  } else if (formaPagamento === "bo") {
    codigoGerado = `34191.79001 01043.510047 91020.150008 1 ${numeroPedido}0000${Math.round(totalAPagar * 100)}`;
    const vencimento = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR");
    instrucoes = `
      <p>Boleto de <b>${formatarReal(totalAPagar)}</b> com vencimento em <b>${vencimento}</b>.</p>
      <span class="codigo-copia">${codigoGerado}</span>
      <p><button class="botao-pequeno" onclick="copiarTexto(codigoGerado)">Copiar código de barras</button></p>`;
  } else {
    const tipo = formaPagamento === "cc" ? `crédito (${parcelas})` : "débito";
    instrucoes = `<p>Pagamento de <b>${formatarReal(totalAPagar)}</b> no ${tipo} aprovado.</p>`;
  }

  carrinho = [];
  cupomAplicado = false;
  desenharCarrinho();

  abrirJanela(`
    <div class="topo-janela">
      <h2 style="margin:0;font-size:26px">Pedido ${numeroPedido} recebido ✓</h2>
      <button class="botao-fechar" onclick="fecharJanela()" aria-label="Fechar">×</button>
    </div>
    ${instrucoes}
    <p class="texto-pequeno">Demonstração: nenhum pagamento real foi processado. O código de rastreio seria enviado por e-mail.</p>
    <button class="botao botao--cheio" onclick="fecharJanela()">Voltar à loja</button>`);
}


/* ---------- 8. FRETE, CONTADOR, NEWSLETTER E OUTROS ---------- */

// Simulação de parcelas na seção "Formas de pagamento"
function desenharSimulacaoDeParcelas() {
  const valorExemplo = 899.9;
  const html = [1, 2, 3, 6, 10].map(n => `<div><b>${n}x</b>${formatarReal(valorExemplo / n)}</div>`).join("");
  pegar("lista-parcelas").innerHTML = html;
}

// Contador regressivo até a meia-noite
function atualizarContador() {
  const agora = new Date();
  const meiaNoite = new Date(agora);
  meiaNoite.setHours(23, 59, 59, 999);

  const segundosRestantes = Math.max(0, Math.floor((meiaNoite - agora) / 1000));
  const doisDigitos = numero => (numero < 10 ? "0" : "") + numero;

  pegar("contador-horas").textContent = doisDigitos(Math.floor(segundosRestantes / 3600));
  pegar("contador-minutos").textContent = doisDigitos(Math.floor((segundosRestantes % 3600) / 60));
  pegar("contador-segundos").textContent = doisDigitos(segundosRestantes % 60);
}

// Cálculo de frete (apenas uma estimativa de demonstração, baseada no 1º dígito do CEP)
pegar("form-frete").onsubmit = function (evento) {
  evento.preventDefault();
  const cep = pegar("campo-cep").value.replace(/\D/g, "");

  if (cep.length !== 8) {
    pegar("resultado-frete").textContent = "Digite um CEP válido com 8 números.";
    return;
  }

  const regiao = Number(cep[0]);
  const dias = regiao < 4 ? 2 + (regiao % 2) : regiao < 7 ? 4 + (regiao % 2) : 6 + (regiao % 3);

  pegar("resultado-frete").innerHTML =
    `Entrega em <b>${dias} a ${dias + 2} dias úteis</b> · Frete <b>grátis</b> acima de R$ 299 (abaixo disso: R$ 29,90). Estimativa de demonstração.`;
};

pegar("form-newsletter").onsubmit = function (evento) {
  evento.preventDefault();
  mostrarAviso(`Cupom ${CUPOM} enviado! Confira seu e-mail.`);
  evento.target.reset();
};

// Filtros por categoria (Todos / Cano baixo / Cano alto)
pegar("filtros").onclick = function (evento) {
  const categoria = evento.target.getAttribute("data-categoria");
  if (categoria === null) return;  // clicou em outra coisa (ex.: na busca)

  filtroCategoria = categoria;
  pegar("filtros").querySelectorAll(".filtro").forEach(botao => {
    botao.setAttribute("aria-pressed", botao === evento.target);
  });
  desenharProdutos();
};

pegar("busca").oninput = desenharProdutos;

// Botão de favoritos: mostra todos os produtos e rola até a lista
pegar("botao-favoritos").onclick = function () {
  if (favoritos.length === 0) {
    mostrarAviso("Nenhum favorito ainda");
    return;
  }
  filtroCategoria = "";
  pegar("busca").value = "";
  desenharProdutos();
  pegar("lista-produtos").scrollIntoView({ block: "start" });
  mostrarAviso(`${favoritos.length} favorito(s): toque no ♥ para remover`);
};

pegar("botao-carrinho").onclick = () => abrirCarrinho(true);
pegar("fechar-carrinho").onclick = () => abrirCarrinho(false);
pegar("fundo-escuro").onclick = () => { abrirCarrinho(false); fecharJanela(); };
pegar("aceitar-cookies").onclick = () => { pegar("aviso-cookies").style.display = "none"; };


/* ---------- 9. INÍCIO ----------
   Roda uma vez quando a página abre. */
pegar("foto-hero").src = FOTOS.af1;
pegar("foto-af1").src = FOTOS.af1;
pegar("foto-mid").src = FOTOS.mid;

desenharProdutos();
desenharCarrinho();
desenharSimulacaoDeParcelas();
atualizarContador();
setInterval(atualizarContador, 1000);

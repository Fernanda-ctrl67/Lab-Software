const selectProduto = document.getElementById('produto');
const inputQuantidade = document.getElementById('quantidade');
const resumoPreco = document.getElementById('resumo-preco');
const formCompra = document.getElementById('form-compra');
const btnLimparCompras = document.getElementById('btn-limpar-compras');
const mensagem = document.getElementById('mensagem');
const tabelaProdutos = document.getElementById('tabela-produtos');
const listaCompras = document.getElementById('lista-compras');

let produtosCache = [];

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function exibirMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

function atualizarResumo() {
  const produto = produtosCache.find((p) => p.id === Number(selectProduto.value));
  const qtd = Math.max(0, Number(inputQuantidade.value) || 0);
  const total = produto ? produto.preco * qtd : 0;
  resumoPreco.textContent = `Total: ${formatarMoeda(total)}`;
}

function renderizarProdutos() {
  const selecionadoAtual = selectProduto.value;

  tabelaProdutos.innerHTML = produtosCache
    .map(
      (p) => `
      <tr>
        <td>${p.nome}</td>
        <td>${formatarMoeda(p.preco)}</td>
        <td>${p.estoque}</td>
      </tr>
    `
    )
    .join('');

  selectProduto.innerHTML = produtosCache
    .map(
      (p) => `
      <option value="${p.id}" ${p.estoque === 0 ? 'disabled' : ''}>
        ${p.nome} (${formatarMoeda(p.preco)} — Estoque: ${p.estoque})
      </option>
    `
    )
    .join('');

  if (selecionadoAtual) {
    selectProduto.value = selecionadoAtual;
  }

  atualizarResumo();
}

function renderizarCompras(compras) {
  if (!compras.length) {
    listaCompras.innerHTML = '<li>Nenhuma compra realizada ainda.</li>';
    return;
  }

  listaCompras.innerHTML = compras
    .map(
      (c) => `
      <li>
        <strong>#${c.id}</strong> — ${c.quantidade}x ${c.produtoNome}
        (${formatarMoeda(c.total)}) — <small>${c.data}</small>
      </li>
    `
    )
    .join('');
}

async function carregarDados() {
  const [resProdutos, resCompras] = await Promise.all([
    fetch('/api/produtos'),
    fetch('/api/compras'),
  ]);

  produtosCache = await resProdutos.json();
  const compras = await resCompras.json();

  renderizarProdutos();
  renderizarCompras(compras);
}

formCompra.addEventListener('submit', async (event) => {
  event.preventDefault();
  exibirMensagem('', '');

  const payload = {
    produtoId: Number(selectProduto.value),
    quantidade: Number(inputQuantidade.value),
  };

  const resposta = await fetch('/api/compras', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    exibirMensagem(dados.erro || 'Erro ao realizar compra.', 'erro');
    return;
  }

  exibirMensagem(
    `Compra #${dados.compra.id} registrada (${formatarMoeda(dados.compra.total)}).`,
    'sucesso'
  );
  inputQuantidade.value = 1;
  await carregarDados();
});

btnLimparCompras.addEventListener('click', async () => {
  exibirMensagem('', '');

  const resposta = await fetch('/api/compras', {
    method: 'DELETE',
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    exibirMensagem(dados.erro || 'Erro ao limpar histórico.', 'erro');
    return;
  }

  exibirMensagem(dados.mensagem, 'sucesso');
  await carregarDados();
});

selectProduto.addEventListener('change', atualizarResumo);
inputQuantidade.addEventListener('input', atualizarResumo);

carregarDados();
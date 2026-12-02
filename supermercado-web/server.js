const express = require("express");
const path = require("path");
const swaggerUi = require("swagger-ui-express");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "API Supermercado — Aula",
    version: "1.0.0",
    description:
      "Endpoints GET, POST e DELETE do sistema de supermercado",
  },
  paths: {
    "/api/produtos": {
      get: {
        summary: "Lista todos os produtos e estoques",
        responses: {
          200: {
            description: "Lista de produtos retornada com sucesso",
          },
        },
      },
    },
    "/api/compras": {
      get: {
        summary: "Lista o histórico de compras realizadas",
        responses: {
          200: {
            description: "Lista de compras retornada com sucesso",
          },
        },
      },
      post: {
        summary: "Realiza uma compra e abate do estoque",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["produtoId", "quantidade"],
                properties: {
                  produtoId: { type: "integer", example: 1 },
                  quantidade: { type: "integer", example: 2 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Compra registrada com sucesso" },
          400: { description: "Quantidade inválida ou estoque insuficiente" },
          404: { description: "Produto não encontrado" },
        },
      },
      delete: {
        summary: "Limpa todo o histórico de compras realizadas",
        responses: {
          200: {
            description: "Histórico de compras removido com sucesso",
          },
        },
      },
    },
  },
};

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

let produtos = [
  { id: 1, nome: "Arroz 5kg", preco: 24.9, estoque: 15 },
  { id: 2, nome: "Feijão Carioca 1kg", preco: 8.5, estoque: 20 },
  { id: 3, nome: "Leite Integral 1L", preco: 4.8, estoque: 30 },
  { id: 4, nome: "Óleo de Soja 900ml", preco: 6.9, estoque: 12 },
  { id: 5, nome: "Café Torrado 500g", preco: 16.5, estoque: 10 },
];

let compras = [];

app.get("/api/produtos", (req, res) => {
  res.json(produtos);
});

app.get("/api/compras", (req, res) => {
  res.json(compras);
});

app.post("/api/compras", (req, res) => {
  const { produtoId, quantidade } = req.body;
  const qtd = Number(quantidade);

  const produto = produtos.find((p) => p.id === Number(produtoId));
  if (!produto) {
    return res.status(404).json({ erro: "Produto não encontrado." });
  }

  if (!Number.isInteger(qtd) || qtd <= 0) {
    return res.status(400).json({ erro: "Informe uma quantidade válida." });
  }

  if (produto.estoque < qtd) {
    return res.status(400).json({
      erro: `Estoque insuficiente. Disponível: ${produto.estoque} unidade(s).`,
    });
  }

  produto.estoque -= qtd;
  const total = Number((produto.preco * qtd).toFixed(2));

  const novaCompra = {
    id: compras.length + 1,
    produtoId: produto.id,
    produtoNome: produto.nome,
    quantidade: qtd,
    precoUnitario: produto.preco,
    total,
    data: new Date().toLocaleString("pt-BR"),
  };

  compras.unshift(novaCompra);
  return res.status(201).json({ compra: novaCompra, produto });
});

// DELETE: limpa o histórico de compras
app.delete("/api/compras", (req, res) => {
  const quantidadeRemovida = compras.length;
  compras = [];
  return res.status(200).json({
    mensagem: "Histórico de compras limpo com sucesso.",
    removidas: quantidadeRemovida,
  });
});

app.listen(PORT, () => {
  console.log(`App: http://localhost:${PORT}`);
  console.log(`Swagger: http://localhost:${PORT}/api-docs`);
});

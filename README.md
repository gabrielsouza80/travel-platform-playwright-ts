# Travel Platform: Playwright + TypeScript

Testes end-to-end de uma plataforma de reservas de viagens. O nome e o endereço do cliente foram omitidos.

Projeto desenvolvido em colaboração com um colega de equipa.

## O que é testado

- **Página inicial:** logo, menus, contactos no cabeçalho, itens vistos recentemente e links do rodapé
- **Pesquisa e reserva:** pesquisa por país e percurso até à página de pagamento, sem concluir a compra
- **Pedido de informação:** preenchimento do formulário e mensagens de campos obrigatórios

## Como está organizado

```text
tests/        cenários: home, search e enquire
pages/        Page Objects, um por página
pages/utils/  ações comuns e gerador de dados de teste
```

## Como correr

O endereço do site não está no código. É preciso defini-lo na variável `BASE_URL`.

```bash
npm ci
npx playwright install chromium
BASE_URL=https://endereco-do-site npx playwright test
npx playwright show-report
```

No PowerShell: `$env:BASE_URL="https://endereco-do-site"; npx playwright test`

## CI

Cada push verifica os tipos e a lista de testes. Os testes E2E correm apenas manualmente, com o endereço guardado no secret `BASE_URL`.

## Quando um teste falha

- **Falha:** link sem URL, erro HTTP, página sem título, menu ou elemento em falta.
- **Aviso no relatório:** links repetidos, links externos e títulos diferentes do texto do link.

## Limitações conhecidas

- A pesquisa ainda tem uma espera fixa de 1 segundo pelo autocomplete.
- O formulário de pedido é preenchido, mas não enviado, para não criar pedidos reais.
- O teste do carrossel está desativado.

# Travel Platform: Playwright + TypeScript

Testes end-to-end de uma plataforma de reservas de viagens de ski. O nome e o endereço do cliente foram omitidos.

Projeto desenvolvido em colaboração com um colega de equipa.

## O que é testado

| Área | Testes | O que cobre |
| --- | --- | --- |
| Pesquisa | 29 | Noites, países, viajantes, alojamento, classificação, área de ski, paginação e limpeza de filtros |
| Cabeçalho e rodapé | 11 | Menus, contactos, favoritos, portal do cliente, avaliações, selos e redes sociais |
| Pedido de informação | 10 | Campos obrigatórios e validação de email, telefone e nome |
| Página inicial | 6 | Títulos, países, carrossel, links e responsividade |
| Página inicial em telemóvel | 6 | Os mesmos pontos em ecrã de telemóvel |

São 62 testes. Com os três browsers de computador e os dois perfis de telemóvel, dão 180 execuções.

## Como está organizado

```text
tests/           cenários
tests/fixtures/  dados de teste
pages/           Page Objects, um por página
pages/utils/     ações comuns, gestor de páginas e gerador de dados
support/         fixture base e dados do ambiente
```

## Como correr

O endereço e o nome do site não estão no código. São definidos em variáveis de ambiente:

- `BASE_URL`: endereço do site (obrigatório)
- `BRAND_NAME`: nome que aparece nos títulos da página

```bash
npm ci
npx playwright install
BASE_URL=https://endereco-do-site BRAND_NAME="Nome do site" npx playwright test --project=chromium
npx playwright show-report
```

No PowerShell: `$env:BASE_URL="https://endereco-do-site"; $env:BRAND_NAME="Nome do site"; npx playwright test`

Relatório Allure: `npm run allure:generate` e depois `npm run allure:open`.

## CI

Cada push verifica os tipos e a lista de testes, sem abrir o site. Os testes E2E correm apenas manualmente, com os valores guardados em secrets.

## Cuidados com o site em produção

- Um worker e sem repetições automáticas, para manter o tráfego baixo.
- Os testes não fazem reservas nem pagamentos.
- O formulário de pedido só é submetido vazio ou com dados inválidos, para verificar as mensagens de erro.

## Limitações conhecidas

- Os seletores e textos foram revistos em junho de 2026 e podem precisar de manutenção se o site mudar.
- O teste de ordenação confirma que há resultados, mas ainda não verifica a ordem dos preços.
- Alguns passos da pesquisa registam avisos em vez de falhar. Com `STRICT_WARNINGS=1`, os avisos fazem o teste falhar.
- As páginas da reserva têm Page Objects, mas os testes desse percurso estão desativados.

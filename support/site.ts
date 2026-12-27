// Dados que identificam o site testado. Vêm do ambiente e nunca ficam no código.
const baseURL = process.env.BASE_URL;
if (!baseURL) {
  throw new Error('Define a variável BASE_URL antes de correr os testes.');
}

export const site = {
  baseURL: new URL('/', baseURL).href,
  // Domínio sem "www.", para aceitar subdomínios como o portal do cliente.
  domain: new URL(baseURL).hostname.replace(/^www\./, ''),
  brand: process.env.BRAND_NAME ?? 'Travel Platform',
};

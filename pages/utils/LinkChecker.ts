// LinkChecker: abre uma lista de links e devolve os problemas encontrados.
// Problema objetivo (sem URL, erro HTTP, página sem título) faz o teste falhar.
// Diferença entre o texto do link e o <h1> é só um aviso, porque pode ser intencional.
import { Page, test } from '@playwright/test';

export interface LinkItem {
  label: string;
  href: string | null;
}

export class LinkChecker {
  constructor(private readonly page: Page) { }

  async check(area: string, links: LinkItem[]): Promise<string[]> {
    const failures: string[] = [];
    const seen = new Map<string, string>();
    const origin = new URL(this.page.url()).origin;
    const tab = await this.page.context().newPage();

    try {
      for (const { label, href } of links) {
        const name = `${area} > ${label || '(sem texto)'}`;

        if (!href) {
          failures.push(`${name}: link sem URL`);
          continue;
        }

        const url = new URL(href, this.page.url());
        if (!url.protocol.startsWith('http')) continue; // mailto:, tel:

        const duplicateOf = seen.get(url.href);
        if (duplicateOf !== undefined) {
          this.warn(`${name}: mesmo destino que "${duplicateOf}"`);
          continue;
        }
        seen.set(url.href, label);

        if (url.origin !== origin) {
          this.warn(`${name}: link externo, não foi aberto`);
          continue;
        }

        const problem = await this.open(tab, url.href, name, label);
        if (problem) failures.push(problem);
      }
    } finally {
      await tab.close();
    }

    return failures;
  }

  private async open(tab: Page, url: string, name: string, label: string): Promise<string | null> {
    try {
      const response = await tab.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
      if (response && response.status() >= 400) return `${name}: HTTP ${response.status()} em ${url}`;

      const heading = tab.locator('h1').first();
      await heading.waitFor({ state: 'attached', timeout: 5_000 });
      const title = (await heading.textContent())?.trim() ?? '';
      if (!title) return `${name}: página sem título em ${url}`;

      if (!this.shareAWord(label, title)) this.warn(`${name}: o título da página é "${title}"`);
      return null;
    } catch (error) {
      return `${name}: ${(error as Error).message.split('\n')[0]}`;
    }
  }

  private shareAWord(label: string, title: string): boolean {
    const words = (text: string) => text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2);
    const titleWords = words(title);
    return words(label).some((word) => titleWords.includes(word));
  }

  // Os avisos aparecem no relatório HTML, junto do teste.
  private warn(description: string): void {
    test.info().annotations.push({ type: 'aviso', description });
  }
}

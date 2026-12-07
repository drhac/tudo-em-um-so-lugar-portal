/**
 * Compacta páginas muito curtas (ex.: páginas de 1 parágrafo / "merreca" de texto
 * ou páginas vazias após remoção de créditos) fundindo-as na página adjacente sem
 * apagar NENHUM caractere do conteúdo original.
 *
 * Mantido em módulo compartilhado para que `TopicPage`, `HistoryTopicPage` e
 * `article-search-index.ts` calculem EXATAMENTE a mesma numeração de páginas e âncoras!
 */
export function compactLessonPages(
  pages: readonly string[],
  minChars = 850,
): string[] {
  const cleaned = pages.map((page) => page.trim()).filter(Boolean);
  if (cleaned.length <= 1) return cleaned;

  const result: string[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const current = cleaned[i];
    // Converte "# Título" solto de uma página interna em "## Título" ao fundir,
    // pois LessonText ignora linhas que começam com "# ".
    const promoteH1 = (text: string) => text.replace(/^# (.+)$/gm, "## $1");

    if (current.length < minChars) {
      if (result.length > 0) {
        result[result.length - 1] = `${result[result.length - 1]}\n\n${promoteH1(current)}`;
      } else if (i + 1 < cleaned.length) {
        cleaned[i + 1] = `${current}\n\n${promoteH1(cleaned[i + 1])}`;
      } else {
        result.push(current);
      }
    } else {
      result.push(current);
    }
  }

  return result;
}

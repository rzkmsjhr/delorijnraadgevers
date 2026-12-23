/** Markdown from CMS text fields to HTML. Markdoc drops raw HTML, so CMS text can't inject markup. */
import Markdoc from '@markdoc/markdoc';

export function renderMarkdown(source: string | null | undefined): string {
  if (!source?.trim()) return '';
  const tree = Markdoc.transform(Markdoc.parse(source));
  // The root is an <article> tag. Sections bring their own wrapper, so render only its children.
  return Markdoc.renderers.html(Markdoc.Tag.isTag(tree) ? tree.children : tree);
}

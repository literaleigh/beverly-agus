// src/utils/markdown.ts
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeStringify from 'rehype-stringify'
import { visit } from 'unist-util-visit'
import { toString } from 'hast-util-to-string'
import type { Root, Element } from 'hast'

export type MarkdownHeading = { id: string; text: string; level: number }
export type MarkdownResult = {
  markup: string
  headings: Array<MarkdownHeading>
}

function rehypeExtractHeadings(headings: MarkdownHeading[]) {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      const match = node.tagName.match(/^h([1-6])$/)
      if (match && node.properties.id) {
        headings.push({
          id: String(node.properties.id),
          text: toString(node),
          level: Number(match[1]),
        })
      }
    })
  }
}

export async function renderMarkdown(content: string): Promise<MarkdownResult> {
  const headings: Array<MarkdownHeading> = []

  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: 'wrap',
      properties: { className: ['anchor'] },
    })
    .use(rehypeExtractHeadings, headings)
    .use(rehypeStringify)
    .process(content)

  return { markup: String(result), headings }
}

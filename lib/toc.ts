import { slugify } from '@/lib/slugify';

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
  preview: string | null;
};

const HEADING_RE = /^(#{2,3})\s+(.+?)(?:\s+#+)?\s*$/;
const FENCE_RE = /^(```|~~~)/;
const TABLE_LINE_RE = /^\s*\|/;
const LIST_OR_QUOTE_MARKER_RE = /^\s*(?:[-*+]|\d+[.)])\s+|^\s*>\s?/;
const PREVIEW_MAX_LENGTH = 160;
// MDX-only lines that aren't prose: block tags and components, image embeds, imports.
const TAG_LINE_RE = /^\s*<\/?([A-Za-z][\w.-]*)/;
const INLINE_TAG_RE = /<\/?[A-Za-z][^>]*>/g;
const IMAGE_LINE_RE = /^\s*!\[/;
const MODULE_LINE_RE = /^\s*(?:import|export)\s/;
// HTML tags that wrap markup rather than sit inside a sentence. Anything
// else at the start of a line (`<kbd>Ctrl</kbd> opens search`) is prose.
const BLOCK_TAGS = new Set([
  'aside',
  'audio',
  'br',
  'details',
  'div',
  'figcaption',
  'figure',
  'hr',
  'iframe',
  'img',
  'picture',
  'section',
  'source',
  'summary',
  'table',
  'video',
]);

// Strips inline markdown emphasis so heading text and anchors stay plain.
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .trim();
}

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split('\n');
  const items: TocItem[] = [];
  let inFence = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';

    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = HEADING_RE.exec(line);
    if (!match) continue;

    const level = match[1]?.length === 2 ? 2 : 3;
    const text = stripInlineMarkdown(match[2] ?? '');
    if (!text) continue;

    items.push({
      id: slugify(text),
      text,
      level,
      preview: findPreview(lines, index + 1),
    });
  }

  return items;
}

// Scans forward from just after a heading for the first paragraph line, stopping at the next heading and skipping over fenced code blocks, MDX/HTML tags, images and imports.
function findPreview(lines: string[], startIndex: number): string | null {
  let inFence = false;

  for (let index = startIndex; index < lines.length; index += 1) {
    const line = lines[index] ?? '';

    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    if (HEADING_RE.test(line)) break;
    if (TABLE_LINE_RE.test(line)) continue;
    if (IMAGE_LINE_RE.test(line) || MODULE_LINE_RE.test(line)) continue;
    const tag = TAG_LINE_RE.exec(line)?.[1];
    if (tag && isMarkupTag(tag)) {
      // Jump to the line the opening tag closes on, so props spread over
      // several lines (`<Gallery images={[...]} />`) aren't read as prose.
      index = findTagEnd(lines, index);
      continue;
    }

    const withoutMarker = line
      .replace(LIST_OR_QUOTE_MARKER_RE, '')
      .replace(INLINE_TAG_RE, '');
    const collapsed = collapseWhitespace(stripInlineMarkdown(withoutMarker));
    if (collapsed.length === 0) continue;

    return collapsed.slice(0, PREVIEW_MAX_LENGTH);
  }

  return null;
}

// Components are capitalized in MDX; lowercase tags count only if they're
// block-level HTML.
function isMarkupTag(name: string): boolean {
  return /^[A-Z]/.test(name) || BLOCK_TAGS.has(name.toLowerCase());
}

// Returns the index of the line where the tag opening on `start` ends: the
// first `>` outside quotes and `{...}` expressions, so `title={"a > b"}`
// doesn't end it early.
function findTagEnd(lines: string[], start: number): number {
  let quote: string | null = null;
  let depth = 0;

  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const from = index === start ? line.indexOf('<') + 1 : 0;

    for (let i = from; i < line.length; i += 1) {
      const char = line[i];
      if (quote) {
        if (char === quote) quote = null;
      } else if (char === '"' || char === "'" || char === '`') {
        quote = char;
      } else if (char === '{') {
        depth += 1;
      } else if (char === '}') {
        depth -= 1;
      } else if (char === '>' && depth === 0) {
        return index;
      }
    }
  }

  return lines.length - 1;
}

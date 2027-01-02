import React from 'react';
import { NOTE_FONTS, NoteColorTheme, NoteFontStyle } from './types';

/**
 * Safely renders rich note content supporting:
 * - Headings: lines starting with "# " or "## "
 * - Bullet points: lines starting with "- " or "• " or "* "
 * - Bold: **text**
 * - Highlight: ==text==
 *
 * Uses pure React nodes (zero raw HTML injection).
 */
export function renderInlineFormatted(
  text: string,
  highlightBg: string,
  keyPrefix: string
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches **bold** or ==highlight== (non-greedy)
  const tokenRegex = /(\*\*[^*\n]+?\*\*|==[^=\n]+?==)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-extrabold">
          {inner}
        </strong>
      );
    } else if (token.startsWith('==') && token.endsWith('==')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <mark
          key={`${keyPrefix}-h-${idx++}`}
          style={{
            backgroundColor: highlightBg,
            color: 'inherit',
            padding: '0 3px',
            borderRadius: '3px',
          }}
        >
          {inner}
        </mark>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : [text];
}

export function extractPlainText(content: string): string {
  return content
    .replace(/^#{1,2}\s+/gm, '')
    .replace(/^[-*•]\s+/gm, '')
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/==([^=\n]+?)==/g, '$1')
    .trim();
}

export function getNoteSnippet(content: string, maxLen = 78): string {
  const plain = extractPlainText(content).replace(/\s+/g, ' ').trim();
  if (!plain) return 'Empty note';
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen - 1).trimEnd()}…`;
}

export interface FormatEditResult {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
}

export function applyInlineWrapper(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  delimiter: '**' | '==',
  placeholder: string
): FormatEditResult {
  const selected = value.slice(selectionStart, selectionEnd);
  const dLen = delimiter.length;

  // Check if selection is already wrapped by delimiter right outside
  const before = value.slice(Math.max(0, selectionStart - dLen), selectionStart);
  const after = value.slice(selectionEnd, selectionEnd + dLen);
  if (before === delimiter && after === delimiter && selected.length > 0) {
    const nextValue =
      value.slice(0, selectionStart - dLen) + selected + value.slice(selectionEnd + dLen);
    return {
      nextValue,
      nextSelectionStart: selectionStart - dLen,
      nextSelectionEnd: selectionEnd - dLen,
    };
  }

  // Check if selected text itself starts and ends with delimiter
  if (
    selected.length >= dLen * 2 + 1 &&
    selected.startsWith(delimiter) &&
    selected.endsWith(delimiter)
  ) {
    const inner = selected.slice(dLen, -dLen);
    const nextValue = value.slice(0, selectionStart) + inner + value.slice(selectionEnd);
    return {
      nextValue,
      nextSelectionStart: selectionStart,
      nextSelectionEnd: selectionStart + inner.length,
    };
  }

  const target = selected || placeholder;
  const wrapped = `${delimiter}${target}${delimiter}`;
  const nextValue = value.slice(0, selectionStart) + wrapped + value.slice(selectionEnd);
  return {
    nextValue,
    nextSelectionStart: selectionStart + dLen,
    nextSelectionEnd: selectionStart + dLen + target.length,
  };
}

export function applyLinePrefix(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: '# ' | '- '
): FormatEditResult {
  // Expand selection to cover full affected lines
  const lineStart = value.lastIndexOf('\n', Math.max(0, selectionStart - 1)) + 1;
  const nextNewline = value.indexOf('\n', selectionEnd);
  const lineEnd = nextNewline === -1 ? value.length : nextNewline;

  const block = value.slice(lineStart, lineEnd);
  const lines = block.split('\n');
  const allHavePrefix = lines.every((line) => line.startsWith(prefix));

  const transformed = lines
    .map((line) => {
      if (allHavePrefix) {
        return line.slice(prefix.length);
      }
      // Strip opposite prefix if switching between heading and bullet
      const stripped = line.replace(/^(#{1,2}\s+|[-*•]\s+)/, '');
      return `${prefix}${stripped}`;
    })
    .join('\n');

  const nextValue = value.slice(0, lineStart) + transformed + value.slice(lineEnd);
  return {
    nextValue,
    nextSelectionStart: lineStart,
    nextSelectionEnd: lineStart + transformed.length,
  };
}

interface RichNoteContentProps {
  content: string;
  theme: NoteColorTheme;
  fontStyle?: NoteFontStyle;
  compact?: boolean;
  centered?: boolean;
  placeholder?: string;
}

export const RichNoteContent: React.FC<RichNoteContentProps> = ({
  content,
  theme,
  fontStyle = 'kalam',
  compact = false,
  centered = false,
  placeholder = 'Click to write formulas, sections, or revision points…',
}) => {
  const font = NOTE_FONTS[fontStyle] || NOTE_FONTS.kalam;
  const bodySize = compact ? font.compactBodySizePx : font.bodySizePx;
  const h1Size = compact ? font.compactH1SizePx : font.h1SizePx;
  const h2Size = compact ? font.compactH2SizePx : font.h2SizePx;

  const trimmed = content.trim();
  if (!trimmed) {
    return (
      <p
        style={{
          color: theme.mutedInk,
          fontFamily: font.fontFamily,
          fontSize: `${bodySize}px`,
          lineHeight: font.lineHeight,
        }}
        className={`opacity-75 select-none ${centered ? 'text-center' : 'text-left'}`}
      >
        {placeholder}
      </p>
    );
  }

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (endIdx: number) => {
    if (bulletBuffer.length === 0) return;
    elements.push(
      <ul
        key={`ul-${endIdx}`}
        style={{ fontSize: `${bodySize}px`, lineHeight: font.lineHeight }}
        className={`${compact ? 'space-y-0.5' : 'space-y-1'} pl-4 list-disc marker:opacity-70 my-1 ${
          centered ? 'text-left inline-block' : ''
        }`}
      >
        {bulletBuffer.map((item, bIdx) => (
          <li key={`li-${endIdx}-${bIdx}`} className="break-words">
            {renderInlineFormatted(item, theme.highlightBg, `li-${endIdx}-${bIdx}`)}
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const bulletMatch = rawLine.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1]);
      return;
    }

    flushBullets(index);

    const h1Match = rawLine.match(/^#\s+(.*)$/);
    if (h1Match) {
      elements.push(
        <div
          key={`h1-${index}`}
          style={{ fontSize: `${h1Size}px`, lineHeight: 1.25 }}
          className="font-bold tracking-tight break-words mt-0.5 mb-1"
        >
          {renderInlineFormatted(h1Match[1], theme.highlightBg, `h1-${index}`)}
        </div>
      );
      return;
    }

    const h2Match = rawLine.match(/^##\s+(.*)$/);
    if (h2Match) {
      elements.push(
        <div
          key={`h2-${index}`}
          style={{ fontSize: `${h2Size}px`, lineHeight: 1.3 }}
          className="font-bold tracking-tight break-words mt-0.5 mb-0.5"
        >
          {renderInlineFormatted(h2Match[1], theme.highlightBg, `h2-${index}`)}
        </div>
      );
      return;
    }

    if (rawLine.trim() === '') {
      elements.push(<div key={`sp-${index}`} className="h-1.5" />);
      return;
    }

    elements.push(
      <p
        key={`p-${index}`}
        style={{ fontSize: `${bodySize}px`, lineHeight: font.lineHeight }}
        className="break-words"
      >
        {renderInlineFormatted(rawLine, theme.highlightBg, `p-${index}`)}
      </p>
    );
  });

  flushBullets(lines.length);

  return (
    <div
      style={{
        color: theme.ink,
        fontFamily: font.fontFamily,
      }}
      className={`space-y-0.5 ${centered ? 'text-center' : 'text-left'}`}
    >
      {elements}
    </div>
  );
};

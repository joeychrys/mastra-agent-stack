"use client";

import type { SyntaxHighlighterProps } from "@assistant-ui/react-markdown";
import type { FC } from "react";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";

// Renders the whole fence (header + body), so assistant-ui's `Pre`/`Code`
// slots are not used. `code` grows while the message streams; the hook only
// tokenizes the newly completed lines.
export const MarkdownCodeBlock: FC<SyntaxHighlighterProps> = ({ language, code }) => {
  const lines = useHighlightedCode(code, language);

  return (
    <CodeBlock className="aui-md-code-block my-2.5">
      <CodeBlockHeader>
        <CodeBlockTitle className="text-muted-foreground lowercase">
          {language || "text"}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        {lines.map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and append-only
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
};

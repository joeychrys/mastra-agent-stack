"use client";

import {
  type ReasoningGroupComponent,
  type ReasoningMessagePartComponent,
  useAuiState,
  useScrollLock,
} from "@assistant-ui/react";
import { BrainIcon } from "lucide-react";
import { memo, useCallback, useRef, useState } from "react";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { MarkdownText } from "./markdown-text";

const ANIMATION_DURATION = 200;

const ReasoningImpl: ReasoningMessagePartComponent = () => <MarkdownText />;

const ReasoningGroupImpl: ReasoningGroupComponent = ({ children, startIndex, endIndex }) => {
  const isStreaming = useAuiState(({ message }) => {
    if (message.status?.type !== "running") return false;
    const lastIndex = message.parts.length - 1;
    if (lastIndex < 0) return false;
    const lastType = message.parts[lastIndex]?.type;
    if (lastType !== "reasoning") return false;
    return lastIndex >= startIndex && lastIndex <= endIndex;
  });

  const collapsibleRef = useRef<HTMLDivElement>(null);
  const lockScroll = useScrollLock(collapsibleRef, ANIMATION_DURATION);

  // Open while the model thinks and closed once it is done, unless the
  // person has toggled it themselves.
  const [userOpen, setUserOpen] = useState<boolean>();
  const open = userOpen ?? isStreaming;

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) lockScroll();
      setUserOpen(next);
    },
    [lockScroll],
  );

  return (
    <Trace className="aui-reasoning-root my-2">
      <TraceCollapsible ref={collapsibleRef} open={open} onOpenChange={handleOpenChange}>
        <TraceCollapsibleTrigger className="aui-reasoning-trigger">
          <TraceLine status={isStreaming ? "running" : undefined}>
            <TraceIcon>
              <BrainIcon />
            </TraceIcon>
            <TraceTitle>{isStreaming ? "Thinking" : "Thought"}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent
          aria-busy={isStreaming}
          className="aui-reasoning-content max-h-64 overflow-y-auto text-sm"
        >
          {children}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
};

const Reasoning = memo(ReasoningImpl);
Reasoning.displayName = "Reasoning";

const ReasoningGroup = memo(ReasoningGroupImpl);
ReasoningGroup.displayName = "ReasoningGroup";

export { Reasoning, ReasoningGroup };

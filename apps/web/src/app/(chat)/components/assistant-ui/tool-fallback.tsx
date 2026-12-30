"use client";

import {
  type ToolCallMessagePartComponent,
  type ToolCallMessagePartStatus,
  useScrollLock,
} from "@assistant-ui/react";
import { WrenchIcon } from "lucide-react";
import { memo, useCallback, useRef, useState } from "react";
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "@/components/ui/code-block";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { cn } from "@/lib/utils";

const ANIMATION_DURATION = 200;

export type ToolFallbackRootProps = Omit<
  React.ComponentProps<typeof TraceCollapsible>,
  "open" | "onOpenChange"
> & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
};

function ToolFallbackRoot({
  className,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  defaultOpen = false,
  children,
  ...props
}: ToolFallbackRootProps) {
  const collapsibleRef = useRef<HTMLDivElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const lockScroll = useScrollLock(collapsibleRef, ANIMATION_DURATION);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) lockScroll();
      if (!isControlled) setUncontrolledOpen(open);
      controlledOnOpenChange?.(open);
    },
    [lockScroll, isControlled, controlledOnOpenChange],
  );

  return (
    <Trace className="my-2">
      <TraceCollapsible
        ref={collapsibleRef}
        open={isOpen}
        onOpenChange={handleOpenChange}
        className={cn("aui-tool-fallback-root", className)}
        {...props}
      >
        {children}
      </TraceCollapsible>
    </Trace>
  );
}

function ToolFallbackTrigger({
  toolName,
  status,
  isError = false,
  className,
  ...props
}: React.ComponentProps<typeof TraceCollapsibleTrigger> & {
  toolName: string;
  status?: ToolCallMessagePartStatus;
  isError?: boolean;
}) {
  const isCancelled = status?.type === "incomplete" && status.reason === "cancelled";
  const failed = !isCancelled && (isError || status?.type === "incomplete");
  const isRunning = !failed && status?.type === "running";
  const requiresAction = !failed && status?.type === "requires-action";
  const label = isCancelled
    ? "Cancelled"
    : failed
      ? "Failed"
      : isRunning
        ? "Running"
        : requiresAction
          ? "Waiting for action:"
          : "Used";

  return (
    <TraceCollapsibleTrigger className={cn("aui-tool-fallback-trigger", className)} {...props}>
      <TraceLine
        status={failed ? "error" : isRunning ? "running" : requiresAction ? "pending" : undefined}
        className={cn(isCancelled && "opacity-60")}
      >
        <TraceIcon>
          <WrenchIcon />
        </TraceIcon>
        <TraceTitle title={`${label} ${toolName}`}>
          {label} {toolName}
        </TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
  );
}

function ToolFallbackContent({
  className,
  ...props
}: React.ComponentProps<typeof TraceCollapsibleContent>) {
  return (
    <TraceCollapsibleContent
      className={cn("aui-tool-fallback-content flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function ToolFallbackArgs({
  args,
  argsText,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  args?: unknown;
  argsText?: string;
}) {
  if (args === undefined && !argsText) return null;

  return (
    <ToolFallbackDetails
      label="Input"
      value={args ?? argsText}
      language="json"
      className={cn("aui-tool-fallback-args", className)}
      {...props}
    />
  );
}

function ToolFallbackDetails({
  label,
  value,
  language,
  isError = false,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  label: string;
  value: unknown;
  language?: string;
  isError?: boolean;
}) {
  const isText = typeof value === "string";
  const code = isText ? value : (JSON.stringify(value, null, 2) ?? String(value));
  // Errors stay plain so the destructive tone is not overridden by token colors.
  const lines = useHighlightedCode(
    code,
    isError ? "text" : (language ?? (isText ? "text" : "json")),
  );

  return (
    <div className={cn("min-w-0 space-y-1", className)} {...props}>
      <p className={cn("text-xs font-medium", isError && "text-destructive")}>{label}</p>
      <CodeBlock size="sm" variant={isError ? "destructive" : "default"}>
        <CodeBlockContent wrap aria-label={`Tool ${label.toLowerCase()}`} className="max-h-64">
          {lines.map((line, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and append-only
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}

function ToolFallbackResult({
  result,
  isError = false,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  result?: unknown;
  isError?: boolean;
}) {
  if (result === undefined) return null;

  return (
    <ToolFallbackDetails
      label={isError ? "Error" : "Output"}
      value={result}
      isError={isError}
      className={cn("aui-tool-fallback-result", className)}
      {...props}
    />
  );
}

function ToolFallbackError({
  status,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  status?: ToolCallMessagePartStatus;
}) {
  if (status?.type !== "incomplete") return null;

  const isCancelled = status.reason === "cancelled";
  const error = status.error ?? (isCancelled ? undefined : "The tool did not complete.");
  if (error === undefined) return null;

  return (
    <ToolFallbackDetails
      label={isCancelled ? "Cancellation reason" : "Error"}
      value={error}
      isError={!isCancelled}
      className={cn("aui-tool-fallback-error", className)}
      {...props}
    />
  );
}

const ToolFallbackImpl: ToolCallMessagePartComponent = ({
  toolName,
  args,
  argsText,
  result,
  status,
  isError,
}) => {
  const isCancelled = status.type === "incomplete" && status.reason === "cancelled";
  const failed = !isCancelled && (isError === true || status.type === "incomplete");
  const [expansion, setExpansion] = useState<{ failed: boolean; open: boolean } | null>(null);
  // A newly failed call opens even if it was collapsed while running. After
  // that, user toggles take precedence, including on restored failed calls.
  const open = expansion?.failed === failed ? expansion.open : failed;

  return (
    <ToolFallbackRoot open={open} onOpenChange={(open) => setExpansion({ failed, open })}>
      <ToolFallbackTrigger toolName={toolName} status={status} isError={isError} />
      <ToolFallbackContent>
        {(!isError || result === undefined) && <ToolFallbackError status={status} />}
        <ToolFallbackArgs
          args={status.type === "running" || status.type === "incomplete" ? undefined : args}
          argsText={argsText}
          className={cn(isCancelled && "opacity-60")}
        />
        {!isCancelled && <ToolFallbackResult result={result} isError={isError} />}
      </ToolFallbackContent>
    </ToolFallbackRoot>
  );
};

const ToolFallback = Object.assign(memo(ToolFallbackImpl), {
  Root: ToolFallbackRoot,
  Trigger: ToolFallbackTrigger,
  Content: ToolFallbackContent,
  Args: ToolFallbackArgs,
  Result: ToolFallbackResult,
  Error: ToolFallbackError,
});

ToolFallback.displayName = "ToolFallback";

export {
  ToolFallback,
  ToolFallbackArgs,
  ToolFallbackContent,
  ToolFallbackError,
  ToolFallbackResult,
  ToolFallbackRoot,
  ToolFallbackTrigger,
};

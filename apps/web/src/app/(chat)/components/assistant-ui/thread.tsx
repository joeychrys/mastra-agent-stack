import {
  ActionBarMorePrimitive,
  ActionBarPrimitive,
  AuiIf,
  BranchPickerPrimitive,
  ComposerPrimitive,
  ErrorPrimitive,
  MessagePrimitive,
  SuggestionPrimitive,
  ThreadPrimitive,
} from "@assistant-ui/react";
import {
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  MessageCircleDashedIcon,
  MoreHorizontalIcon,
  PencilIcon,
  RefreshCwIcon,
  SquareIcon,
} from "lucide-react";
import type { FC } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageContent, MessageFooter } from "@/components/ui/message";
import { cn } from "@/lib/utils";
import { ComposerAddAttachment, ComposerAttachments, UserMessageAttachments } from "./attachment";
import { MarkdownText } from "./markdown-text";
import { Reasoning, ReasoningGroup } from "./reasoning";
import { ToolFallback } from "./tool-fallback";
import { TooltipIconButton } from "./tooltip-icon-button";

export const Thread: FC = () => {
  return (
    <ThreadPrimitive.Root
      className="aui-root aui-thread-root bg-background @container flex h-full flex-col"
      style={{
        ["--thread-max-width" as string]: "44rem",
      }}
    >
      <ThreadPrimitive.Viewport
        turnAnchor="top"
        className="aui-thread-viewport relative flex flex-1 flex-col overflow-x-auto overflow-y-scroll scroll-smooth px-4 pt-4"
      >
        <AuiIf condition={(s) => s.thread.isEmpty}>
          <ThreadWelcome />
        </AuiIf>

        <ThreadPrimitive.Messages
          components={{
            UserMessage,
            EditComposer,
            AssistantMessage,
          }}
        />

        <ThreadPrimitive.ViewportFooter className="aui-thread-viewport-footer bg-background sticky bottom-0 mx-auto mt-auto flex w-full max-w-(--thread-max-width) flex-col gap-4 overflow-visible rounded-t-3xl pb-4 md:pb-6">
          <ThreadScrollToBottom />
          <Composer />
        </ThreadPrimitive.ViewportFooter>
      </ThreadPrimitive.Viewport>
    </ThreadPrimitive.Root>
  );
};

const ThreadScrollToBottom: FC = () => {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <TooltipIconButton
        tooltip="Scroll to bottom"
        variant="outline"
        className="aui-thread-scroll-to-bottom dark:bg-background dark:hover:bg-accent absolute -top-12 z-10 self-center rounded-full p-4 disabled:invisible"
      >
        <ArrowDownIcon />
      </TooltipIconButton>
    </ThreadPrimitive.ScrollToBottom>
  );
};

const ThreadWelcome: FC = () => {
  return (
    <div className="aui-thread-welcome-root mx-auto flex w-full max-w-(--thread-max-width) grow flex-col px-4">
      <Empty className="aui-thread-welcome-message fade-in slide-in-from-bottom-1 animate-in fill-mode-both duration-200">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageCircleDashedIcon />
          </EmptyMedia>
          <EmptyTitle className="text-xl">Hello there!</EmptyTitle>
          <EmptyDescription className="text-base">How can I help you today?</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <ThreadSuggestions />
    </div>
  );
};

const ThreadSuggestions: FC = () => {
  return (
    <div className="aui-thread-welcome-suggestions flex scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain pb-4 empty:hidden">
      <ThreadPrimitive.Suggestions
        components={{
          Suggestion: ThreadSuggestionItem,
        }}
      />
    </div>
  );
};

const ThreadSuggestionItem: FC = () => {
  return (
    <SuggestionPrimitive.Trigger send asChild>
      <Button
        variant="outline"
        size="sm"
        className="aui-thread-welcome-suggestion fade-in slide-in-from-bottom-2 animate-in fill-mode-both shrink-0 duration-200"
      >
        <SuggestionPrimitive.Title />
      </Button>
    </SuggestionPrimitive.Trigger>
  );
};

// `InputGroup` dims itself when any descendant is disabled, which includes the
// Send button while the input is empty — so it would change fill as you type.
// Keep a constant fill/opacity, and drop the focus ring (the border still
// changes color on focus).
const COMPOSER_INPUT_GROUP =
  "rounded-2xl has-disabled:opacity-100 has-[[data-slot=input-group-control]:focus-visible]:ring-0";

const Composer: FC = () => {
  return (
    <ComposerPrimitive.Root className="aui-composer-root relative flex w-full flex-col">
      <ComposerPrimitive.AttachmentDropzone asChild>
        <InputGroup
          className={cn(
            COMPOSER_INPUT_GROUP,
            "aui-composer-attachment-dropzone bg-background dark:bg-background has-disabled:bg-background dark:has-disabled:bg-background data-[dragging=true]:border-ring data-[dragging=true]:bg-accent/50 data-[dragging=true]:border-dashed",
          )}
        >
          <ComposerAttachments />
          <ComposerPrimitive.Input asChild>
            <InputGroupTextarea
              placeholder="Send a message..."
              className="aui-composer-input max-h-32 min-h-14 px-4 pt-3 text-sm"
              rows={1}
              autoFocus
              aria-label="Message input"
            />
          </ComposerPrimitive.Input>
          <ComposerAction />
        </InputGroup>
      </ComposerPrimitive.AttachmentDropzone>
    </ComposerPrimitive.Root>
  );
};

const ComposerAction: FC = () => {
  return (
    <InputGroupAddon align="block-end" className="aui-composer-action-wrapper">
      <ComposerAddAttachment />
      <AuiIf condition={(s) => !s.thread.isRunning}>
        <ComposerPrimitive.Send asChild>
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            className="aui-composer-send ml-auto rounded-full"
            aria-label="Send message"
          >
            <ArrowUpIcon className="aui-composer-send-icon" />
          </InputGroupButton>
        </ComposerPrimitive.Send>
      </AuiIf>
      <AuiIf condition={(s) => s.thread.isRunning}>
        <ComposerPrimitive.Cancel asChild>
          <InputGroupButton
            variant="default"
            size="icon-sm"
            className="aui-composer-cancel ml-auto rounded-full"
            aria-label="Stop generating"
          >
            <SquareIcon className="aui-composer-cancel-icon size-3 fill-current" />
          </InputGroupButton>
        </ComposerPrimitive.Cancel>
      </AuiIf>
    </InputGroupAddon>
  );
};

const MessageError: FC = () => {
  return (
    <MessagePrimitive.Error>
      <ErrorPrimitive.Root asChild>
        <Alert variant="destructive" className="aui-message-error-root mt-2">
          <AlertCircleIcon />
          <AlertDescription>
            <ErrorPrimitive.Message className="aui-message-error-message line-clamp-2" />
          </AlertDescription>
        </Alert>
      </ErrorPrimitive.Root>
    </MessagePrimitive.Error>
  );
};

// Layout comes from shadcn `Message` / `Bubble`; state, parts and actions stay
// assistant-ui primitives. The assistant reply is an unboxed (`ghost`) bubble
// at full width so Markdown, tool cards and reasoning keep their own layout.
const AssistantMessage: FC = () => {
  return (
    <MessagePrimitive.Root
      className="aui-assistant-message-root fade-in slide-in-from-bottom-1 animate-in mx-auto w-full max-w-(--thread-max-width) px-2 py-3 duration-150"
      data-role="assistant"
    >
      <Message align="start">
        <MessageContent className="gap-1">
          <Bubble variant="ghost" className="aui-assistant-message-bubble w-full">
            <BubbleContent className="aui-assistant-message-content w-full overflow-visible text-foreground">
              <MessagePrimitive.Parts
                components={{
                  Text: MarkdownText,
                  Reasoning,
                  ReasoningGroup,
                  tools: { Fallback: ToolFallback },
                }}
              />
              <MessageError />
            </BubbleContent>
          </Bubble>

          {/* `items-stretch` (not the default `items-center`): the action bar
              floats (absolute) on earlier messages, and centering would lift it
              half its height onto the content above. */}
          <MessageFooter className="aui-assistant-message-footer items-stretch">
            <BranchPicker />
            <AssistantActionBar />
          </MessageFooter>
        </MessageContent>
      </Message>
    </MessagePrimitive.Root>
  );
};

const AssistantActionBar: FC = () => {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide="not-last"
      autohideFloat="single-branch"
      className="aui-assistant-action-bar-root text-muted-foreground data-floating:bg-background col-start-3 row-start-2 -ml-1 flex gap-1 data-floating:absolute data-floating:rounded-md data-floating:border data-floating:p-1 data-floating:shadow-sm"
    >
      <ActionBarPrimitive.Copy asChild>
        <TooltipIconButton tooltip="Copy">
          <AuiIf condition={(s) => s.message.isCopied}>
            <CheckIcon />
          </AuiIf>
          <AuiIf condition={(s) => !s.message.isCopied}>
            <CopyIcon />
          </AuiIf>
        </TooltipIconButton>
      </ActionBarPrimitive.Copy>
      <ActionBarPrimitive.Reload asChild>
        <TooltipIconButton tooltip="Refresh">
          <RefreshCwIcon />
        </TooltipIconButton>
      </ActionBarPrimitive.Reload>
      <ActionBarMorePrimitive.Root>
        <ActionBarMorePrimitive.Trigger asChild>
          <TooltipIconButton tooltip="More" className="data-[state=open]:bg-accent">
            <MoreHorizontalIcon />
          </TooltipIconButton>
        </ActionBarMorePrimitive.Trigger>
        <ActionBarMorePrimitive.Content
          side="bottom"
          align="start"
          className="aui-action-bar-more-content bg-popover text-popover-foreground z-50 min-w-32 overflow-hidden rounded-md border p-1 shadow-md"
        >
          <ActionBarPrimitive.ExportMarkdown asChild>
            <ActionBarMorePrimitive.Item className="aui-action-bar-more-item hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none">
              <DownloadIcon className="size-4" />
              Export as Markdown
            </ActionBarMorePrimitive.Item>
          </ActionBarPrimitive.ExportMarkdown>
        </ActionBarMorePrimitive.Content>
      </ActionBarMorePrimitive.Root>
    </ActionBarPrimitive.Root>
  );
};

const UserMessage: FC = () => {
  return (
    <MessagePrimitive.Root
      className="aui-user-message-root fade-in slide-in-from-bottom-1 animate-in mx-auto w-full max-w-(--thread-max-width) px-2 py-3 duration-150"
      data-role="user"
    >
      <Message align="end">
        <MessageContent className="gap-2">
          <UserMessageAttachments />

          <Bubble variant="muted" align="end" className="aui-user-message-bubble">
            <BubbleContent className="aui-user-message-content text-foreground">
              <MessagePrimitive.Parts />
            </BubbleContent>
            {/* Floats left of the bubble, as before, so it never shifts layout. */}
            <div className="aui-user-action-bar-wrapper absolute top-1/2 left-0 -translate-x-full -translate-y-1/2 pr-2">
              <UserActionBar />
            </div>
          </Bubble>

          {/* Only mount the footer when there is something in it, so a
              single-branch message gets no extra gap. */}
          <AuiIf condition={(s) => s.message.branchCount >= 2}>
            <MessageFooter className="aui-user-message-footer px-0">
              <BranchPicker className="aui-user-branch-picker mr-0" />
            </MessageFooter>
          </AuiIf>
        </MessageContent>
      </Message>
    </MessagePrimitive.Root>
  );
};

const UserActionBar: FC = () => {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide="not-last"
      className="aui-user-action-bar-root flex flex-col items-end"
    >
      <ActionBarPrimitive.Edit asChild>
        <TooltipIconButton tooltip="Edit" className="aui-user-action-edit p-4">
          <PencilIcon />
        </TooltipIconButton>
      </ActionBarPrimitive.Edit>
    </ActionBarPrimitive.Root>
  );
};

const EditComposer: FC = () => {
  return (
    <MessagePrimitive.Root className="aui-edit-composer-wrapper mx-auto flex w-full max-w-(--thread-max-width) flex-col px-2 py-3">
      <ComposerPrimitive.Root className="aui-edit-composer-root ml-auto flex w-full max-w-[85%] flex-col">
        <InputGroup
          className={cn(
            COMPOSER_INPUT_GROUP,
            "bg-muted dark:bg-muted has-disabled:bg-muted dark:has-disabled:bg-muted",
          )}
        >
          <ComposerPrimitive.Input asChild>
            <InputGroupTextarea
              className="aui-edit-composer-input text-foreground min-h-14 px-4 pt-3 text-sm"
              autoFocus
            />
          </ComposerPrimitive.Input>
          <InputGroupAddon align="block-end" className="aui-edit-composer-footer justify-end">
            <ComposerPrimitive.Cancel asChild>
              <InputGroupButton variant="ghost" size="sm">
                Cancel
              </InputGroupButton>
            </ComposerPrimitive.Cancel>
            <ComposerPrimitive.Send asChild>
              <InputGroupButton variant="default" size="sm">
                Update
              </InputGroupButton>
            </ComposerPrimitive.Send>
          </InputGroupAddon>
        </InputGroup>
      </ComposerPrimitive.Root>
    </MessagePrimitive.Root>
  );
};

const BranchPicker: FC<BranchPickerPrimitive.Root.Props> = ({ className, ...rest }) => {
  return (
    <BranchPickerPrimitive.Root
      hideWhenSingleBranch
      className={cn(
        "aui-branch-picker-root text-muted-foreground mr-2 -ml-2 inline-flex items-center text-xs",
        className,
      )}
      {...rest}
    >
      <BranchPickerPrimitive.Previous asChild>
        <TooltipIconButton tooltip="Previous">
          <ChevronLeftIcon />
        </TooltipIconButton>
      </BranchPickerPrimitive.Previous>
      <span className="aui-branch-picker-state font-medium">
        <BranchPickerPrimitive.Number /> / <BranchPickerPrimitive.Count />
      </span>
      <BranchPickerPrimitive.Next asChild>
        <TooltipIconButton tooltip="Next">
          <ChevronRightIcon />
        </TooltipIconButton>
      </BranchPickerPrimitive.Next>
    </BranchPickerPrimitive.Root>
  );
};

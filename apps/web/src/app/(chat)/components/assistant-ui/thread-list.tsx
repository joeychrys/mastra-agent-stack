import {
  AuiIf,
  ThreadListItemMorePrimitive,
  ThreadListItemPrimitive,
  ThreadListPrimitive,
  useAuiState,
} from "@assistant-ui/react";
import { MoreHorizontalIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { FC } from "react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export const ThreadList: FC = () => {
  return (
    <ThreadListPrimitive.Root className="aui-root aui-thread-list-root flex flex-col">
      <SidebarMenu>
        <SidebarMenuItem>
          <ThreadListNew />
        </SidebarMenuItem>
      </SidebarMenu>
      <SidebarGroup className="mt-2 px-0">
        <SidebarGroupLabel>Recents</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu className="gap-0.5">
            <AuiIf condition={({ threads }) => threads.isLoading}>
              <ThreadListSkeleton />
            </AuiIf>
            <AuiIf condition={({ threads }) => !threads.isLoading}>
              <ThreadListPrimitive.Items components={{ ThreadListItem }} />
            </AuiIf>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </ThreadListPrimitive.Root>
  );
};

const ThreadListNew: FC = () => {
  const isActive = useAuiState(({ threads }) => threads.newThreadId === threads.mainThreadId);

  return (
    <ThreadListPrimitive.New asChild>
      <SidebarMenuButton isActive={isActive} className="aui-thread-list-new">
        <PlusIcon />
        <span>New chat</span>
      </SidebarMenuButton>
    </ThreadListPrimitive.New>
  );
};

// Fixed widths: `SidebarMenuSkeleton` randomizes its width, which differs
// between the server render and hydration.
const SKELETON_WIDTHS = ["80%", "65%", "72%", "58%", "68%"];

const ThreadListSkeleton: FC = () => {
  return SKELETON_WIDTHS.map((width, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton with fixed length, never reordered
    <SidebarMenuItem key={i} role="status" aria-label="Loading threads">
      <div className="aui-thread-list-skeleton flex h-8 items-center rounded-md px-2">
        <Skeleton className="h-4 flex-1" style={{ maxWidth: width }} />
      </div>
    </SidebarMenuItem>
  ));
};

const ThreadListItem: FC = () => {
  const isActive = useAuiState((s) => s.threads.mainThreadId === s.threadListItem.id);

  return (
    <ThreadListItemPrimitive.Root asChild>
      <SidebarMenuItem className="aui-thread-list-item">
        <ThreadListItemPrimitive.Trigger asChild>
          <SidebarMenuButton isActive={isActive} className="aui-thread-list-item-trigger">
            <span>
              <ThreadListItemPrimitive.Title fallback="New Chat" />
            </span>
          </SidebarMenuButton>
        </ThreadListItemPrimitive.Trigger>
        <ThreadListItemMore />
      </SidebarMenuItem>
    </ThreadListItemPrimitive.Root>
  );
};

const ThreadListItemMore: FC = () => {
  return (
    <ThreadListItemMorePrimitive.Root>
      <ThreadListItemMorePrimitive.Trigger asChild>
        <SidebarMenuAction
          showOnHover
          className="aui-thread-list-item-more peer-data-active/menu-button:opacity-100"
        >
          <MoreHorizontalIcon />
          <span className="sr-only">More options</span>
        </SidebarMenuAction>
      </ThreadListItemMorePrimitive.Trigger>
      {/* assistant-ui's menu is Radix, so these mirror the shadcn dropdown
          styles using Radix's `data-state` / `data-highlighted` attributes. */}
      <ThreadListItemMorePrimitive.Content
        side="bottom"
        align="start"
        className="aui-thread-list-item-more-content bg-popover text-popover-foreground ring-foreground/10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 z-50 min-w-36 overflow-hidden rounded-lg p-1 shadow-md ring-1 duration-100"
      >
        <ThreadListItemPrimitive.Archive asChild>
          <ThreadListItemMorePrimitive.Item className="aui-thread-list-item-more-item text-destructive data-highlighted:bg-destructive/10 dark:data-highlighted:bg-destructive/20 relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none [&_svg]:size-4 [&_svg]:shrink-0">
            <Trash2Icon />
            Delete
          </ThreadListItemMorePrimitive.Item>
        </ThreadListItemPrimitive.Archive>
      </ThreadListItemMorePrimitive.Content>
    </ThreadListItemMorePrimitive.Root>
  );
};

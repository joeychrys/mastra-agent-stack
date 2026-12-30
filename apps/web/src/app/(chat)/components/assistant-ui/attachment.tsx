"use client";

import {
  AttachmentPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  useAui,
  useAuiState,
} from "@assistant-ui/react";
import { FileTextIcon, PlusIcon, XIcon } from "lucide-react";
import { type FC, useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/shallow";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

const useFileSrc = (file: File | undefined) => {
  const src = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);

  useEffect(() => {
    return () => {
      if (src) {
        URL.revokeObjectURL(src);
      }
    };
  }, [src]);

  return src;
};

const useAttachmentSrc = () => {
  const { file, src } = useAuiState(
    useShallow((s): { file?: File; src?: string } => {
      if (s.attachment.type !== "image") return {};
      if (s.attachment.file) return { file: s.attachment.file };
      const src = s.attachment.content?.filter((c) => c.type === "image")[0]?.image;
      if (!src) return {};
      return { src };
    }),
  );

  return useFileSrc(file) ?? src;
};

const AttachmentPreview: FC<{ src: string; name: string }> = ({ src, name }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    // biome-ignore lint/performance/noImgElement: blob URLs with unknown dimensions — next/image requires explicit width/height
    <img
      src={src}
      alt={name}
      className={cn(
        "block h-auto max-h-[80vh] w-auto max-w-full object-contain",
        isLoaded
          ? "aui-attachment-preview-image-loaded"
          : "aui-attachment-preview-image-loading invisible",
      )}
      onLoad={() => setIsLoaded(true)}
    />
  );
};

const AttachmentPreviewDialog: FC<{ src: string; name: string }> = ({ src, name }) => {
  return (
    <Dialog>
      <DialogTrigger
        render={<AttachmentTrigger aria-label={`Preview ${name}`} className="cursor-pointer" />}
      />
      <DialogContent className="aui-attachment-preview-dialog-content p-2 sm:max-w-3xl">
        <DialogTitle className="aui-sr-only sr-only">{name}</DialogTitle>
        <div className="aui-attachment-preview bg-background relative mx-auto flex max-h-[80dvh] w-full items-center justify-center overflow-hidden">
          <AttachmentPreview src={src} name={name} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

const TYPE_LABELS: Record<string, string> = {
  image: "Image",
  document: "Document",
  file: "File",
};

const AttachmentUI: FC = () => {
  const aui = useAui();
  const isComposer = aui.attachment.source === "composer";
  const src = useAttachmentSrc();
  const name = useAuiState((s) => s.attachment.name);
  const typeLabel = useAuiState((s) => TYPE_LABELS[s.attachment.type] ?? s.attachment.type);
  const state = useAuiState((s) => {
    switch (s.attachment.status.type) {
      case "running":
        return "uploading";
      case "incomplete":
        return "error";
      default:
        return "done";
    }
  });

  return (
    <AttachmentPrimitive.Root asChild>
      <Attachment state={state} size="sm" className="aui-attachment-root max-w-60">
        <AttachmentMedia variant={src ? "image" : "icon"}>
          {src ? (
            // biome-ignore lint/performance/noImgElement: blob URLs with unknown dimensions — next/image requires explicit width/height
            <img src={src} alt={name} />
          ) : (
            <FileTextIcon />
          )}
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>
            <AttachmentPrimitive.Name />
          </AttachmentTitle>
          <AttachmentDescription>{typeLabel}</AttachmentDescription>
        </AttachmentContent>
        {isComposer && (
          <AttachmentActions>
            <AttachmentPrimitive.Remove asChild>
              <AttachmentAction aria-label={`Remove ${name}`}>
                <XIcon />
              </AttachmentAction>
            </AttachmentPrimitive.Remove>
          </AttachmentActions>
        )}
        {src && <AttachmentPreviewDialog src={src} name={name} />}
      </Attachment>
    </AttachmentPrimitive.Root>
  );
};

export const UserMessageAttachments: FC = () => {
  return (
    <div className="aui-user-message-attachments-end flex w-full flex-wrap justify-end gap-2 empty:hidden">
      <MessagePrimitive.Attachments components={{ Attachment: AttachmentUI }} />
    </div>
  );
};

export const ComposerAttachments: FC = () => {
  return (
    <InputGroupAddon
      align="block-start"
      className="aui-composer-attachments flex-wrap empty:hidden"
    >
      <ComposerPrimitive.Attachments components={{ Attachment: AttachmentUI }} />
    </InputGroupAddon>
  );
};

export const ComposerAddAttachment: FC = () => {
  return (
    <ComposerPrimitive.AddAttachment asChild>
      <InputGroupButton
        size="icon-sm"
        variant="outline"
        className="aui-composer-add-attachment rounded-full"
        aria-label="Add attachment"
      >
        <PlusIcon />
      </InputGroupButton>
    </ComposerPrimitive.AddAttachment>
  );
};

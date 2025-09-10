import {
  ThreadPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ActionBarPrimitive,
  BranchPickerPrimitive,
  ErrorPrimitive,
} from "@assistant-ui/react";
import type { FC } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  Square,
} from "lucide-react";

import { TooltipIconButton } from "@/components/assistant-ui/tooltip-icon-button";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MarkdownText } from "./markdown-text";
import { ToolFallback } from "./tool-fallback";

export const Thread: FC<{ fontColor?: string }> = ({ fontColor }) => {
  return (
    <ThreadPrimitive.Root
      className="flex h-full flex-col"
      style={{
        ["--thread-max-width" as string]: "48rem",
        ["--thread-padding-x" as string]: "1rem",
      }}
    >
      <ThreadPrimitive.Viewport className="relative flex min-w-0 flex-1 flex-col gap-6 overflow-y-scroll">
        <ThreadWelcome />

        <ThreadPrimitive.Messages
          components={{
            UserMessage: (props) => <UserMessage {...props} fontColor={fontColor} />,
            EditComposer,
            AssistantMessage: (props) => <AssistantMessage {...props} fontColor={fontColor} />,
          }}
        />

        {/* Typing indicator */}
        <ThreadPrimitive.If running>
          <TypingIndicator />
        </ThreadPrimitive.If>

        <ThreadPrimitive.If empty={false}>
          <motion.div className="min-h-6 min-w-6 shrink-0" />
        </ThreadPrimitive.If>
      </ThreadPrimitive.Viewport>

      <Composer />
    </ThreadPrimitive.Root>
  );
};

/* ✅ Typing indicator */
const TypingIndicator: FC = () => (
  <div className="flex items-center gap-2 px-6 py-2 text-muted-foreground">
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.2s]"></span>
    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.4s]"></span>
    <span className="text-sm">NEXA Ai is typing...</span>
  </div>
);

/* ✅ Welcome message */
const ThreadWelcome: FC = () => (
  <ThreadPrimitive.Empty>
    <div className="mx-auto flex w-full max-w-[var(--thread-max-width)] flex-grow flex-col px-[var(--thread-padding-x)]">
      <div className="flex w-full flex-grow flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-pulse"
        >
          Asalam U Alaikum 👋
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-muted-foreground/80 text-lg mt-2"
        >
          How can <span className="font-semibold">NEXA Ai</span> guide you today?
        </motion.div>
      </div>
    </div>
  </ThreadPrimitive.Empty>
);

const Composer: FC = () => (
  <div className="relative mx-auto flex w-full max-w-[var(--thread-max-width)] flex-col gap-4 px-[var(--thread-padding-x)] pb-4 md:pb-6">
    <ThreadScrollToBottom />
    <ComposerPrimitive.Root className="relative flex w-full flex-col rounded-2xl focus-within:ring-2 focus-within:ring-indigo-500">
      <ComposerPrimitive.Input
        placeholder="Type your message..."
        className="bg-black/30 text-inherit placeholder:text-gray-400 max-h-[calc(50dvh)] min-h-16 w-full resize-none rounded-t-2xl px-4 pt-2 pb-3 text-base outline-none backdrop-blur-sm"
        rows={1}
        aria-label="Message input"
      />
      <ComposerAction />
    </ComposerPrimitive.Root>
  </div>
);

const ComposerAction: FC = () => (
  <div className="bg-black/30 relative flex items-center justify-between rounded-b-2xl border-x border-b border-white/10 p-2 backdrop-blur-sm">
    <TooltipIconButton tooltip="Attach file" variant="ghost" className="hover:bg-white/10 p-3.5">
      <PlusIcon />
    </TooltipIconButton>

    <ThreadPrimitive.If running={false}>
      <ComposerPrimitive.Send asChild>
        <Button type="submit" variant="default" className="hover:bg-primary/75 size-8 rounded-full border">
          <ArrowUpIcon className="size-5" />
        </Button>
      </ComposerPrimitive.Send>
    </ThreadPrimitive.If>

    <ThreadPrimitive.If running>
      <ComposerPrimitive.Cancel asChild>
        <Button type="button" variant="default" className="hover:bg-primary/75 size-8 rounded-full border">
          <Square className="size-3.5 fill-white dark:size-4 dark:fill-black" />
        </Button>
      </ComposerPrimitive.Cancel>
    </ThreadPrimitive.If>
  </div>
);

/* ✅ Assistant bubble */
const AssistantMessage: FC<{ fontColor?: string }> = ({ fontColor }) => (
  <MessagePrimitive.Root asChild>
    <motion.div
      className="relative mx-auto flex w-full max-w-[var(--thread-max-width)] gap-3 px-[var(--thread-padding-x)] py-3"
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role="assistant"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white">
        🤖
      </div>
      <div
        className="flex flex-col bg-black/40 px-4 py-2 rounded-2xl shadow-md max-w-[75%] backdrop-blur-sm"
        style={{ color: fontColor || "inherit" }}
      >
        <MessagePrimitive.Content components={{ Text: MarkdownText, tools: { Fallback: ToolFallback } }} />
        <MessageError />
        <span className="text-xs opacity-70 mt-1">NEXA Ai • {new Date().toLocaleTimeString()}</span>
      </div>
    </motion.div>
  </MessagePrimitive.Root>
);

/* ✅ User bubble */
const UserMessage: FC<{ fontColor?: string }> = ({ fontColor }) => (
  <MessagePrimitive.Root asChild>
    <motion.div
      className="mx-auto flex w-full max-w-[var(--thread-max-width)] justify-end px-[var(--thread-padding-x)] py-3"
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      data-role="user"
    >
      <div
        className="flex flex-col bg-white/20 px-4 py-2 rounded-2xl shadow-md max-w-[75%] backdrop-blur-sm"
        style={{ color: fontColor || "inherit" }}
      >
        <MessagePrimitive.Content components={{ Text: MarkdownText }} />
        <span className="text-xs opacity-80 mt-1">You • {new Date().toLocaleTimeString()}</span>
      </div>
    </motion.div>
  </MessagePrimitive.Root>
);

const MessageError: FC = () => (
  <MessagePrimitive.Error>
    <ErrorPrimitive.Root className="border-destructive bg-destructive/10 text-destructive mt-2 rounded-md border p-2 text-sm">
      <ErrorPrimitive.Message className="line-clamp-2" />
    </ErrorPrimitive.Root>
  </MessagePrimitive.Error>
);

const EditComposer: FC = () => (
  <div className="mx-auto flex w-full max-w-[var(--thread-max-width)] flex-col gap-4 px-[var(--thread-padding-x)]">
    <ComposerPrimitive.Root className="bg-black/20 ml-auto flex w-full max-w-7/8 flex-col rounded-xl backdrop-blur-sm">
      <ComposerPrimitive.Input className="flex min-h-[60px] w-full resize-none bg-transparent p-4 outline-none" autoFocus />
      <div className="mx-3 mb-3 flex items-center gap-2 self-end">
        <ComposerPrimitive.Cancel asChild>
          <Button variant="ghost" size="sm">Cancel</Button>
        </ComposerPrimitive.Cancel>
        <ComposerPrimitive.Send asChild>
          <Button size="sm">Update</Button>
        </ComposerPrimitive.Send>
      </div>
    </ComposerPrimitive.Root>
  </div>
);

const ThreadScrollToBottom: FC = () => (
  <ThreadPrimitive.ScrollToBottom asChild>
    <TooltipIconButton
      tooltip="Scroll to bottom"
      variant="outline"
      className="absolute bottom-20 right-6 rounded-full p-3 bg-black/40 text-white hover:bg-black/60 disabled:invisible"
    >
      <ArrowDownIcon />
    </TooltipIconButton>
  </ThreadPrimitive.ScrollToBottom>
);

const BranchPicker: FC<BranchPickerPrimitive.Root.Props> = ({ className, ...rest }) => (
  <BranchPickerPrimitive.Root
    hideWhenSingleBranch
    className={cn("text-muted-foreground inline-flex items-center text-xs", className)}
    {...rest}
  />
);

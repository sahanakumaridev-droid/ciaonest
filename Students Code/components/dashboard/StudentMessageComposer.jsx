"use client";

import { useRef, useState } from "react";
import { Loader2, Paperclip, Send, Smile, X } from "lucide-react";
import StudentChatEmojiPicker from "@/components/dashboard/StudentChatEmojiPicker";

const ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,application/pdf,.pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_MB = 10;

/**
 * @param {{
 *   draft: string,
 *   onDraftChange: (value: string) => void,
 *   attachment: File | null,
 *   onAttachmentChange: (file: File | null) => void,
 *   onSend: () => void,
 *   sending?: boolean,
 *   error?: string,
 * }} props
 */
export default function StudentMessageComposer({
  draft,
  onDraftChange,
  attachment,
  onAttachmentChange,
  onSend,
  sending = false,
  error = "",
}) {
  const fileRef = useRef(null);
  const emojiWrapRef = useRef(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [localError, setLocalError] = useState("");

  const pickFile = (fileList) => {
    setLocalError("");
    const file = fileList?.[0];
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) {
      setLocalError(`File must be under ${MAX_MB}MB`);
      return;
    }
    onAttachmentChange(file);
  };

  const canSend = Boolean(draft.trim() || attachment) && !sending;
  const displayError = error || localError;

  return (
    <div className="dashboard-messages-composer shrink-0 border-t border-[#15314A]/10 bg-white">
      {attachment && (
        <div className="flex items-center gap-2 mb-1.5 px-1 py-1.5 rounded-lg bg-[#FAFBFC] text-xs">
          <Paperclip className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
          <span className="truncate flex-1 font-medium text-[#15314A]">{attachment.name}</span>
          <button
            type="button"
            onClick={() => onAttachmentChange(null)}
            className="p-1.5 rounded-lg hover:bg-[#F3F4F6] touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Remove attachment"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => {
            pickFile(e.target.files);
            e.target.value = "";
          }}
        />

        <div
          className={`flex flex-1 min-w-0 items-center rounded-full border bg-white pl-0.5 pr-0.5 min-h-[44px] ${
            displayError ? "border-red-400" : "border-[#15314A]/12"
          }`}
        >
          <button
            type="button"
            disabled={sending}
            onClick={() => fileRef.current?.click()}
            className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-[#FAFBFC] active:bg-[#F3F4F6] disabled:opacity-50 touch-manipulation"
            aria-label="Attach image or file"
          >
            <Paperclip className="w-[18px] h-[18px]" />
          </button>

          <input
            type="text"
            value={draft}
            onChange={(e) => {
              onDraftChange(e.target.value);
              if (localError) setLocalError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend();
              }
            }}
            placeholder="Type a message…"
            disabled={sending}
            className="flex-1 min-w-0 bg-transparent border-0 px-1.5 py-2 text-sm outline-none placeholder:text-[#9CA3AF] disabled:opacity-60"
          />

          <div className="relative shrink-0" ref={emojiWrapRef}>
            <button
              type="button"
              disabled={sending}
              onClick={() => setEmojiOpen((o) => !o)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-[#FAFBFC] active:bg-[#F3F4F6] disabled:opacity-50 touch-manipulation"
              aria-label="Insert emoji"
            >
              <Smile className="w-[18px] h-[18px]" />
            </button>
            <StudentChatEmojiPicker
              open={emojiOpen}
              onClose={() => setEmojiOpen(false)}
              onSelect={(emoji) => onDraftChange(`${draft}${emoji}`)}
              containerRef={emojiWrapRef}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          className="shrink-0 w-11 h-11 rounded-full bg-[#A51C30] text-white flex items-center justify-center hover:bg-[#8e1829] active:bg-[#7a1524] transition-colors disabled:opacity-50 touch-manipulation"
          aria-label="Send"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
      {displayError && (
        <p className="text-xs text-red-600 mt-1.5 px-1" role="alert">
          {displayError}
        </p>
      )}
    </div>
  );
}

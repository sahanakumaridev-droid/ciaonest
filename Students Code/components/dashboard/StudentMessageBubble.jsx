"use client";

import { useEffect, useState } from "react";
import { FileText, Download, ImageOff } from "lucide-react";

function inferMediaType(mediaType, url) {
  if (mediaType === "IMAGE" || mediaType === "DOCUMENT") return mediaType;
  if (!url) return null;
  const path = url.split("?")[0].toLowerCase();
  if (/\.(jpe?g|png|gif|webp|bmp|svg)$/.test(path)) return "IMAGE";
  if (/\.(pdf|doc|docx)$/.test(path)) return "DOCUMENT";
  if (url.startsWith("blob:") && mediaType) return mediaType;
  return null;
}

/**
 * @param {{ message: object, isMine?: boolean }} props
 */
export default function StudentMessageBubble({ message, isMine = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedType = inferMediaType(message.mediaType, message.mediaUrl);
  const isImage = resolvedType === "IMAGE" && Boolean(message.mediaUrl);
  const isFile = resolvedType === "DOCUMENT" && Boolean(message.mediaUrl);
  const fileName = message.mediaFileName ?? "Attachment";

  useEffect(() => {
    setImgFailed(false);
  }, [message.id, message.mediaUrl]);

  return (
    <div className={`flex w-full ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-fit max-w-[min(100%,85vw)] sm:max-w-[min(100%,22rem)] lg:max-w-[min(100%,24rem)] rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-sm shadow-sm ${
          isMine
            ? "bg-[#A51C30] text-white rounded-br-sm"
            : "bg-white border border-[#15314A]/8 text-[#4B5563] rounded-bl-sm"
        }`}
      >
        {isImage && !imgFailed && (
          <a href={message.mediaUrl} target="_blank" rel="noopener noreferrer" className="block mb-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={message.mediaUrl}
              alt={fileName !== "Attachment" ? fileName : "Shared image"}
              className="block w-full min-w-[120px] max-w-[240px] max-h-52 rounded-lg object-contain bg-black/5"
              onError={() => setImgFailed(true)}
            />
          </a>
        )}
        {isImage && imgFailed && (
          <a
            href={message.mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 mb-1 px-2 py-1.5 rounded-lg text-xs font-semibold ${
              isMine ? "bg-white/15 hover:bg-white/25" : "bg-[#FAFBFC] hover:bg-[#F3F4F6]"
            }`}
          >
            <ImageOff className="w-4 h-4 shrink-0" />
            <span className="truncate">Open image</span>
            <Download className="w-3.5 h-3.5 shrink-0 opacity-70" />
          </a>
        )}
        {isFile && (
          <a
            href={message.mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={fileName}
            className={`flex items-center gap-2 mb-1 px-2 py-1.5 rounded-lg text-xs font-semibold ${
              isMine ? "bg-white/15 hover:bg-white/25" : "bg-[#FAFBFC] hover:bg-[#F3F4F6]"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="truncate">{fileName}</span>
            <Download className="w-3.5 h-3.5 shrink-0 opacity-70" />
          </a>
        )}
        {message.text?.trim() && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
        <p className={`text-[10px] mt-1 ${isMine ? "text-white/70" : "text-[#9CA3AF]"}`}>
          {message.time}
        </p>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { inferMediaType } from '../../lib/messageMedia';
import { FileText, Download, ImageOff } from 'lucide-react';

/**
 * @param {{ message: object, isMine?: boolean }} props
 */
export default function MessageBubble({ message, isMine = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const mediaUrl = resolveMediaUrl(message.mediaUrl);
  const resolvedType = inferMediaType(message.mediaType, mediaUrl);
  const isImage = resolvedType === 'IMAGE' && Boolean(mediaUrl);
  const isFile = resolvedType === 'DOCUMENT' && Boolean(mediaUrl);
  const fileName = message.mediaFileName ?? 'Attachment';
  const hasContent = Boolean(message.text?.trim()) || isImage || isFile;

  useEffect(() => {
    setImgFailed(false);
  }, [message.id, mediaUrl]);

  return (
    <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
      <div className={cn(
        'max-w-[85%] sm:max-w-[70%] px-3 py-2 rounded-xl text-sm',
        isMine
          ? 'bg-theme-500 text-white rounded-br-sm'
          : 'bg-[var(--muted)] text-[var(--foreground)] rounded-bl-sm',
      )}>
        {isImage && !imgFailed && (
          <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block mb-1">
            <img
              src={mediaUrl}
              alt={fileName !== 'Attachment' ? fileName : 'Shared image'}
              className="block w-full min-w-[120px] max-w-[240px] max-h-52 rounded-lg object-contain bg-black/10"
              onError={() => setImgFailed(true)}
            />
          </a>
        )}
        {isImage && imgFailed && (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex items-center gap-2 mb-1 px-2 py-1.5 rounded-lg text-xs font-semibold',
              isMine ? 'bg-white/15 hover:bg-white/25' : 'bg-[var(--background)] hover:bg-[var(--accent)]',
            )}
          >
            <ImageOff className="w-4 h-4 shrink-0" />
            <span className="truncate">Open image</span>
            <Download className="w-3.5 h-3.5 shrink-0 opacity-70" />
          </a>
        )}
        {isFile && (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={fileName}
            className={cn(
              'flex items-center gap-2 mb-1 px-2 py-1.5 rounded-lg text-xs font-semibold',
              isMine ? 'bg-white/15 hover:bg-white/25' : 'bg-[var(--background)] hover:bg-[var(--accent)]',
            )}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span className="truncate">{fileName}</span>
            <Download className="w-3.5 h-3.5 shrink-0 opacity-70" />
          </a>
        )}
        {message.text?.trim() && (
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
        )}
        {!hasContent && mediaUrl && (
          <a
            href={mediaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'text-xs font-semibold underline underline-offset-2',
              isMine ? 'text-white/90' : 'text-theme-500',
            )}
          >
            View attachment
          </a>
        )}
        <p className={cn(
          'text-[10px] mt-1',
          isMine ? 'text-white/70' : 'text-[var(--muted-foreground)]',
        )}>
          {message.time}
        </p>
      </div>
    </div>
  );
}

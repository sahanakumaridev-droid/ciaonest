import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';
import { resolveMediaUrl } from '../../lib/mediaUrl';
import { inferMediaType } from '../../lib/messageMedia';
import { FileText, Download, ImageOff } from 'lucide-react';

const ROLE_STYLES = {
  student: 'bg-blue-500/12 text-[var(--foreground)] rounded-bl-sm border border-blue-500/20',
  landlord: 'bg-theme-500 text-white rounded-br-sm',
  other: 'bg-[var(--muted)] text-[var(--foreground)] rounded-bl-sm',
};

/**
 * @param {{ message: object }} props
 */
export default function AdminMessageBubble({ message }) {
  const [imgFailed, setImgFailed] = useState(false);
  const mediaUrl = resolveMediaUrl(message.mediaUrl);
  const resolvedType = inferMediaType(message.mediaType, mediaUrl);
  const isImage = resolvedType === 'IMAGE' && Boolean(mediaUrl);
  const isFile = resolvedType === 'DOCUMENT' && Boolean(mediaUrl);
  const fileName = message.mediaFileName ?? 'Attachment';
  const hasContent = Boolean(message.text?.trim()) || isImage || isFile;
  const bubbleCls = ROLE_STYLES[message.from] ?? ROLE_STYLES.other;
  const isLandlord = message.from === 'landlord';

  useEffect(() => {
    setImgFailed(false);
  }, [message.id, mediaUrl]);

  return (
    <div className={cn('flex flex-col gap-0.5', message.from === 'landlord' ? 'items-end' : 'items-start')}>
      {message.senderName && (
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] px-1">
          {message.senderName}
          <span className="font-normal normal-case ml-1">
            ({message.senderRole === 'LANDLORD' ? 'Landlord' : 'Student'})
          </span>
        </span>
      )}
      <div className={cn('max-w-[85%] sm:max-w-[72%] px-3 py-2 rounded-xl text-sm', bubbleCls)}>
        {isImage && !imgFailed && (
          <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className="block mb-1">
            <img
              src={mediaUrl}
              alt={fileName}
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
              isLandlord ? 'bg-white/15' : 'bg-[var(--background)]',
            )}
          >
            <ImageOff className="w-4 h-4 shrink-0" />
            <span className="truncate">Open image</span>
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
              isLandlord ? 'bg-white/15' : 'bg-[var(--background)]',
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
        <p className={cn('text-[10px] mt-1', isLandlord ? 'text-white/70' : 'text-[var(--muted-foreground)]')}>
          {message.time}
        </p>
      </div>
    </div>
  );
}

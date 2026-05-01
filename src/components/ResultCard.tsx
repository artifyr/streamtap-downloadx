import { ExtractedItem } from "../types";

interface ResultCardProps {
  item: ExtractedItem;
  onCopy: (text: string) => void;
  onDownload: (url: string, filename: string) => void;
}

export default function ResultCard({ item, onCopy, onDownload }: ResultCardProps) {
  return (
    <div className={`glass rounded-3xl p-5 flex flex-col md:flex-row justify-between items-center gap-5 transition-all ${!item.success ? 'border-red-500/30' : 'hover:border-white/20'}`}>
      <div className="flex-1 min-w-0 w-full text-left">
        <div className="flex items-center gap-3">
          <h3 className="font-medium tracking-wide text-sm truncate text-white/90" title={item.title}>{item.title}</h3>
          {item.success ? (
            <span className="proxy-badge">Success</span>
          ) : (
            <span className="proxy-badge bg-red-900/30 text-red-300 border-red-500/30">Failed</span>
          )}
        </div>
      </div>
      <div className="flex gap-3 w-full md:w-auto shrink-0">
        {item.success ? (
          <>
            <button 
              onClick={() => onCopy(item.directLink)} 
              className="flex-1 md:flex-none glass-btn text-[11px] px-5 py-2.5 rounded-xl font-medium tracking-wide text-white/80 transition-colors"
            >
              Copy Link
            </button>
            <button 
              onClick={() => onDownload(item.directLink, `${item.title.replace(/[^a-z0-9]/gi, '_')}.mp4`)} 
              className="flex-1 md:flex-none glass-btn-primary text-[11px] px-6 py-2.5 rounded-xl font-bold tracking-wide text-white transition-all active:scale-95"
            >
              Download MP4
            </button>
          </>
        ) : (
          <p className="text-xs tracking-wide text-red-400/80 italic">Check original link</p>
        )}
      </div>
    </div>
  );
}

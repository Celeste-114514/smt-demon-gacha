import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

interface DemonImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export const DemonImage: React.FC<DemonImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'object-contain',
  fallbackLabel,
}) => {
  const resolvedSrc = src && src.startsWith('/images/') ? `https://cdn.jsdelivr.net/gh/Celeste-114514/smt-demon-gacha@main/public${src}` : src;
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-slate-900/90 to-slate-950/95 text-slate-500 select-none ${className}`}
      >
        <div className="relative flex items-center justify-center w-14 h-14 rounded-full border border-cyan-500/25 bg-cyan-950/20 mb-2">
          <Sparkles className="w-6 h-6 text-cyan-400/50" />
        </div>
        <span className="text-[11px] font-mono-tech tracking-wider uppercase text-slate-500 px-2 text-center truncate max-w-full">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-slate-900/70 flex items-center justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
        </div>
      )}
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
};

import React, { useEffect, useState } from 'react';

interface StoryBlockProps {
  turnId: number;
  advisorName: string;
  advisorTitle: string;
  advisorQuote: string;
  text: string;
  skipLabel: string;
  instant?: boolean;
  onComplete?: () => void;
}

const StoryBlock: React.FC<StoryBlockProps> = ({
  turnId,
  advisorName,
  advisorTitle,
  advisorQuote,
  text,
  skipLabel,
  instant = false,
  onComplete,
}) => {
  const [visibleChars, setVisibleChars] = useState<number>(
    instant ? text.length : 0
  );

  useEffect(() => {
    if (instant) {
      setVisibleChars(text.length);
      onComplete?.();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleChars(text.length);
      onComplete?.();
      return;
    }

    setVisibleChars(0);
    let cursor = 0;
    const stepSize = 6; // Brisk editorial reveal (~360 chars/sec)
    const interval = window.setInterval(() => {
      cursor += stepSize;
      if (cursor >= text.length) {
        setVisibleChars(text.length);
        window.clearInterval(interval);
        onComplete?.();
      } else {
        setVisibleChars(cursor);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [turnId, text, instant, onComplete]);

  const isTyping = visibleChars < text.length;

  const handleSkip = () => {
    setVisibleChars(text.length);
    onComplete?.();
  };

  return (
    <article className="om-win bg-obsidian-900 border border-brass-400/20 p-4 sm:p-5 animate-panel-in">
      {/* Advisor Dispatch Attribution */}
      {advisorQuote && (
        <div className="pb-3 mb-3 border-b border-slate-800/80">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-mono text-brass-300">
              {advisorName}
              <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-400">{advisorTitle}</span>
            </p>
            {isTyping && (
              <button
                type="button"
                onClick={handleSkip}
                className="text-xs font-mono text-slate-400 hover:text-brass-300 underline underline-offset-4 transition-colors"
              >
                {skipLabel}
              </button>
            )}
          </div>
          <p className="font-prose text-[15px] italic text-brass-200/95 mt-1.5 leading-relaxed">
            «&nbsp;{advisorQuote}&nbsp;»
          </p>
        </div>
      )}

      {/* Main Narrative Body Prose (editorial 65-75ch readability) */}
      <p className="font-prose text-slate-200 text-[15px] sm:text-base leading-[1.7] max-w-[72ch] whitespace-pre-wrap">
        {text.slice(0, visibleChars)}
        {isTyping && (
          <span
            className="inline-block w-1.5 h-4 ml-1 bg-brass-400 align-middle"
            aria-hidden="true"
          />
        )}
      </p>
    </article>
  );
};

export default StoryBlock;
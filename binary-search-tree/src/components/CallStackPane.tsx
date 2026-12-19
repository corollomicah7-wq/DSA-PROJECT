import {AnimatePresence, motion} from 'motion/react';
import {Activity, Clock, CornerUpLeft, Layers, Target} from 'lucide-react';
import {FrameStatus, StackFrame} from '../lib/recursionTrace';

interface CallStackPaneProps {
  frames: StackFrame[];
}

function getStatusMeta(status: FrameStatus) {
  switch (status) {
    case 'ACTIVE':
      return {
        label: 'ACTIVE',
        Icon: Activity,
        textClass: 'text-[#18181b]',
        borderClass: 'border-[#18181b]',
        bgClass: 'bg-[#f6c945]',
        tagBg: 'bg-[#fdf6e3] text-[#18181b] border-[#18181b]',
      };
    case 'WAITING':
      return {
        label: 'WAITING',
        Icon: Clock,
        textClass: 'text-[#f6c945]',
        borderClass: 'border-[#18181b]',
        bgClass: 'bg-[#18181b]',
        tagBg: 'bg-[#f6c945] text-[#18181b] border-[#18181b]',
      };
    case 'BASE_CASE':
      return {
        label: 'BASE CASE',
        Icon: Target,
        textClass: 'text-[#18181b]',
        borderClass: 'border-[#18181b]',
        bgClass: 'bg-[#f4a7b9]',
        tagBg: 'bg-[#fdf6e3] text-[#18181b] border-[#18181b]',
      };
    case 'RETURNING':
      return {
        label: 'RETURNING',
        Icon: CornerUpLeft,
        textClass: 'text-[#18181b]',
        borderClass: 'border-[#18181b]',
        bgClass: 'bg-[#5ca45b]',
        tagBg: 'bg-[#fdf6e3] text-[#18181b] border-[#18181b]',
      };
  }
}

export function CallStackPane({frames}: CallStackPaneProps) {
  // Render top-of-stack at the top so push adds to top and pop removes from top
  const reversedFrames = [...frames].reverse();

  return (
    <aside
      aria-label="Recursive call stack memory"
      className="arcade-box flex flex-col overflow-hidden bg-[#fdf6e3]"
    >
      {/* Pane Header */}
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-[#18181b] bg-[#f4a7b9] px-4 py-2.5">
        <div className="flex items-center gap-2 font-pixel text-[10px] text-[#18181b]">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>CALL STACK</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {frames.length} {frames.length === 1 ? 'FRAME' : 'FRAMES'}
          </span>
        </div>
        <span className="font-pixel text-[9px] text-[#18181b]">TOP ↑</span>
      </div>

      {/* Stack Container */}
      <div className="custom-scrollbar flex min-h-[250px] max-h-[340px] flex-1 flex-col gap-3 overflow-y-auto bg-[#f7efe0] p-4">
        {reversedFrames.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center border-[3px] border-dashed border-[#18181b] bg-[#fdf6e3] p-6 text-center">
            <p className="font-pixel text-[10px] text-[#18181b]">STACK EMPTY (0 FRAMES)</p>
            <p className="mt-2 max-w-xs text-base leading-snug text-[#18181b]/75">
              Run Insert, Search, or a Traversal to watch activation frames push onto the stack and
              pop as returns unwind.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {reversedFrames.map((frame, idx) => {
              const isTop = idx === 0;
              const meta = getStatusMeta(frame.status);
              const StatusIcon = meta.Icon;
              const isWaiting = frame.status === 'WAITING';

              return (
                <motion.div
                  key={frame.id}
                  layout
                  initial={{opacity: 0, y: -10, scale: 0.98}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: -10, scale: 0.97}}
                  transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                  className={`arcade-box p-3 ${meta.borderClass} ${meta.bgClass}`}
                >
                  {/* Top Row: Frame Depth + Signature + Dual-Coded State Tag */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-pixel text-[9px] tabular-nums ${
                          isWaiting ? 'text-[#fdf6e3]/75' : 'text-[#18181b]/75'
                        }`}
                      >
                        #{frame.depth + 1}
                      </span>
                      <code
                        className={`truncate font-mono text-xs font-bold ${
                          isWaiting ? 'text-[#fdf6e3]' : 'text-[#18181b]'
                        }`}
                      >
                        {frame.signature}
                      </code>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 border-2 px-1.5 py-0.5 font-pixel text-[8px] tracking-wide whitespace-nowrap shrink-0 ${meta.tagBg}`}
                    >
                      <StatusIcon className="h-3 w-3" aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                  </div>

                  {/* Parameters & Locals Grid */}
                  <div
                    className={`mt-2.5 grid grid-cols-1 gap-1.5 border-t-2 pt-2 text-xs sm:grid-cols-2 ${
                      isWaiting
                        ? 'border-[#fdf6e3]/20 text-[#fdf6e3]'
                        : 'border-[#18181b]/20 text-[#18181b]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span
                        className={`block font-pixel text-[8px] ${
                          isWaiting ? 'text-[#fdf6e3]/70' : 'text-[#18181b]/70'
                        }`}
                      >
                        PARAMS
                      </span>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono">
                        {frame.params.map((p) => (
                          <span key={p.name}>
                            <span className="opacity-70">{p.name}:</span>{' '}
                            <span className="font-bold">{p.value}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <span
                        className={`block font-pixel text-[8px] ${
                          isWaiting ? 'text-[#fdf6e3]/70' : 'text-[#18181b]/70'
                        }`}
                      >
                        LOCALS
                      </span>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono">
                        {frame.locals.map((l) => (
                          <span key={l.name}>
                            <span className="opacity-70">{l.name}:</span>{' '}
                            <span className={`font-bold ${meta.textClass}`}>{l.value}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Return Value Banner when Returning */}
                  {frame.returnValue !== undefined && (
                    <div className="mt-2 flex items-center justify-between border-2 border-[#18181b] bg-[#fdf6e3] px-2.5 py-1 font-pixel text-[8px] text-[#18181b]">
                      <span>RETURN</span>
                      <span>→ {frame.returnValue}</span>
                    </div>
                  )}

                  {isTop && frames.length > 1 && frame.returnValue === undefined && (
                    <div
                      className={`mt-1.5 flex items-center justify-between font-pixel text-[8px] ${
                        isWaiting ? 'text-[#fdf6e3]/75' : 'text-[#18181b]/75'
                      }`}
                    >
                      <span>ACTIVE FRAME · LINE {frame.activeLine}</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </aside>
  );
}
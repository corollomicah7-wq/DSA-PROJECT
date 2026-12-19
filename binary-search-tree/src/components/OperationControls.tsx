import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { OperationType } from '../lib/recursionTrace';

interface OperationControlsProps {
  inputValue: string;
  onInputChange: (val: string) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  inputError: string | null;
  onInsert: () => void;
  onSearch: () => void;
  onTraversal: (order: 'inorder' | 'preorder' | 'postorder') => void;
  activeOperation: OperationType | null;
  hasTrace: boolean;
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onPlayPause: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onStepReset: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (speed: number) => void;
  hasNodes: boolean;
  // Optional reference-layout props (wired up in App.tsx in Step 5)
  onClearTree?: () => void;
  onLoadSample?: () => void;
  onLoadSkewed?: () => void;
  onLoadRandom?: () => void;
}

const SPEEDS = [
  { label: '0.5x', ms: 1400 },
  { label: '1x', ms: 800 },
  { label: '2x', ms: 380 },
];

export function OperationControls({
  inputValue,
  onInputChange,
  inputRef,
  inputError,
  onInsert,
  onSearch,
  onTraversal,
  activeOperation,
  hasTrace,
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onPlayPause,
  onStepPrev,
  onStepNext,
  onStepReset,
  onScrub,
  onSpeedChange,
  hasNodes,
  onClearTree,
  onLoadSample,
  onLoadSkewed,
  onLoadRandom,
}: OperationControlsProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInsert();
  };

  return (
    <aside
      aria-label="BST Controls"
      className="arcade-box flex flex-col gap-4 bg-[#fdf6e3] p-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b-[3px] border-[#18181b] pb-2.5">
        <h2 className="font-pixel text-[11px] tracking-tight text-[#18181b]">
          BST CONTROLS
        </h2>
        <span className="arcade-box bg-[#f6c945] px-2 py-0.5 font-pixel text-[9px] text-[#18181b]">
          IO
        </span>
      </div>

      {/* Enter Integer Value + Insert / Search / Clear */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
        <label
          htmlFor="bst-node-input"
          className="font-pixel text-[9px] text-[#18181b]/80"
        >
          ENTER INTEGER VALUE (0-999):
        </label>

        <div className="flex gap-2">
          <input
            id="bst-node-input"
            ref={inputRef}
            type="number"
            inputMode="numeric"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="e.g. 42"
            className={`arcade-box h-10 min-w-0 flex-1 bg-white px-3 text-lg text-[#18181b] placeholder:text-base placeholder:text-[#18181b]/45 focus:outline-none ${
              inputError
                ? 'border-[#d95d47] bg-[#fde8e4]'
                : 'border-[#18181b] focus:bg-[#fffdf7]'
            }`}
          />
          <button
            type="submit"
            className="arcade-btn inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#5ca45b] px-3.5 text-[10px] text-[#18181b] hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>INSERT</span>
          </button>
        </div>

        {inputError && (
          <p
            role="alert"
            className="arcade-box bg-[#d95d47] px-2.5 py-1 font-pixel text-[8px] text-white"
          >
            {inputError}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSearch}
            className="arcade-btn inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap bg-[#f6c945] px-3 text-[9px] text-[#18181b] hover:brightness-105"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>SEARCH</span>
          </button>

          {onClearTree ? (
            <button
              type="button"
              onClick={onClearTree}
              disabled={!hasNodes}
              className="arcade-btn inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap bg-[#d95d47] px-3 text-[9px] text-white hover:brightness-105"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CLEAR TREE</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStepReset}
              disabled={!hasTrace}
              className="arcade-btn inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap bg-[#f7efe0] px-3 text-[9px] text-[#18181b] hover:bg-[#f6c945]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>RESET STEP</span>
            </button>
          )}
        </div>
      </form>

      {/* Preset Stages */}
      {(onLoadSample || onLoadSkewed || onLoadRandom) && (
        <div className="flex flex-col gap-2 border-t-[3px] border-[#18181b] pt-3">
          <span className="font-pixel text-[9px] text-[#18181b]/80">
            PRESET STAGES:
          </span>

          {onLoadSample && (
            <button
              type="button"
              onClick={onLoadSample}
              className="arcade-btn flex flex-col items-start gap-1 bg-[#f6c945] px-3 py-2 text-left text-[#18181b] hover:brightness-105"
            >
              <span className="text-[9px]">▸ EXAMPLE 01</span>
              <span className="font-sans text-[11px] font-medium opacity-90">
                Custom (3, 17, 25, 4, 5, 7, 7, 26, 6, 10, 28, 26)
              </span>
            </button>
          )}

          {onLoadSkewed && (
            <button
              type="button"
              onClick={onLoadSkewed}
              className="arcade-btn flex flex-col items-start gap-1 bg-[#f7efe0] px-3 py-2 text-left text-[#18181b] hover:bg-[#f6c945]"
            >
              <span className="text-[9px]">▸ EXAMPLE 02</span>
              <span className="font-sans text-[11px] font-medium opacity-90">
                Skewed Right (10, 20, 30, 40, 50)
              </span>
            </button>
          )}

          {onLoadRandom && (
            <button
              type="button"
              onClick={onLoadRandom}
              className="arcade-btn flex flex-col items-start gap-1 bg-[#f4a7b9] px-3 py-2 text-left text-[#18181b] hover:brightness-105"
            >
              <span className="flex items-center gap-1.5 text-[9px]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                RANDOM STAGE
              </span>
              <span className="font-sans text-[11px] font-medium opacity-90">
                Generate 7 Random Nodes
              </span>
            </button>
          )}
        </div>
      )}

      {/* Traversals */}
      <div className="flex flex-col gap-2 border-t-[3px] border-[#18181b] pt-3">
        <span className="flex items-center gap-1.5 font-pixel text-[9px] text-[#18181b]/80">
          <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
          TRAVERSALS:
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['inorder', 'preorder', 'postorder'] as const).map((order) => {
            const label =
              order === 'inorder'
                ? 'INORDER'
                : order === 'preorder'
                  ? 'PREORDER'
                  : 'POSTORDER';
            const isSelected = activeOperation === order && hasTrace;
            return (
              <button
                key={order}
                type="button"
                onClick={() => onTraversal(order)}
                disabled={!hasNodes}
                className={`arcade-btn h-8 whitespace-nowrap px-1.5 text-[8px] ${
                  isSelected
                    ? 'bg-[#f4a7b9] text-[#18181b]'
                    : 'bg-[#f6c945] text-[#18181b] hover:brightness-105'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Playback & Speed */}
      <div className="flex flex-col gap-2.5 border-t-[3px] border-[#18181b] pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onStepReset}
              disabled={!hasTrace || stepIndex === 0}
              title="Reset to step 0"
              aria-label="Reset playback to start"
              className="arcade-btn inline-flex h-8 w-8 items-center justify-center bg-[#f7efe0] text-[#18181b] hover:bg-[#f6c945]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onStepPrev}
              disabled={!hasTrace || stepIndex <= 0}
              title="Previous step"
              aria-label="Previous step"
              className="arcade-btn inline-flex h-8 w-8 items-center justify-center bg-[#f7efe0] text-[#18181b] hover:bg-[#f6c945]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onPlayPause}
              disabled={!hasTrace}
              title="Play / Pause"
              className={`arcade-btn inline-flex h-8 items-center gap-1.5 whitespace-nowrap px-3 text-[9px] ${
                isPlaying
                  ? 'bg-[#d95d47] text-white'
                  : 'bg-[#5ca45b] text-[#18181b]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>PLAY</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onStepNext}
              disabled={!hasTrace || stepIndex >= totalSteps - 1}
              title="Next step"
              aria-label="Next step"
              className="arcade-btn inline-flex h-8 w-8 items-center justify-center bg-[#f7efe0] text-[#18181b] hover:bg-[#f6c945]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <span className="font-pixel text-[9px] tabular-nums text-[#18181b]">
            {hasTrace ? `${stepIndex + 1}/${totalSteps}` : 'IDLE'}
          </span>
        </div>

        <input
          id="step-scrubber"
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={hasTrace ? stepIndex : 0}
          disabled={!hasTrace || totalSteps <= 1}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label="Step progress scrubber"
          className="w-full accent-[#18181b] disabled:cursor-not-allowed disabled:opacity-50"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="font-pixel text-[9px] text-[#18181b]/80">SPEED:</span>
          <div className="flex items-center gap-1">
            {SPEEDS.map((s) => {
              const active = speed === s.ms;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onSpeedChange(s.ms)}
                  className={`arcade-btn h-7 px-2 text-[8px] ${
                    active
                      ? 'bg-[#f4a7b9] text-[#18181b]'
                      : 'bg-[#f7efe0] text-[#18181b] hover:bg-[#f6c945]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
import {useState} from 'react';
import {Code2, ListOrdered} from 'lucide-react';
import {OPERATION_CODE, OperationType, TraceStep} from '../lib/recursionTrace';

interface CodeTracePaneProps {
  operation: OperationType;
  steps: TraceStep[];
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
}

export function CodeTracePane({
  operation,
  steps,
  currentStepIndex,
  onSelectStep,
}: CodeTracePaneProps) {
  const [tab, setTab] = useState<'code' | 'log'>('code');
  const currentStep = steps[currentStepIndex] ?? null;
  const codeLines = OPERATION_CODE[operation];
  const activeLine = currentStep ? currentStep.activeLine : null;

  const opTitle =
    operation === 'insert'
      ? 'insert(node, val)'
      : operation === 'search'
        ? 'search(node, val)'
        : operation === 'inorder'
          ? 'inOrder(node)'
          : operation === 'preorder'
            ? 'preOrder(node)'
            : 'postOrder(node)';

  return (
    <section
      aria-label="Recursive code highlighter and execution log"
      className="arcade-box flex flex-col overflow-hidden bg-[#fdf6e3]"
    >
      {/* Header with Segmented Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#18181b] bg-[#f6c945] px-4 py-2.5">
        <div className="flex items-center gap-2 font-pixel text-[9px] text-[#18181b]">
          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>TRACE</span>
          <span aria-hidden="true">·</span>
          <code className="font-mono text-xs font-bold">{opTitle}</code>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`arcade-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[8px] whitespace-nowrap shrink-0 ${
              tab === 'code'
                ? 'bg-[#f4a7b9] text-[#18181b]'
                : 'bg-[#fdf6e3] text-[#18181b] hover:bg-[#5ca45b]'
            }`}
          >
            <Code2 className="h-3 w-3" aria-hidden="true" />
            <span>CODE</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('log')}
            className={`arcade-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-[8px] whitespace-nowrap shrink-0 ${
              tab === 'log'
                ? 'bg-[#f4a7b9] text-[#18181b]'
                : 'bg-[#fdf6e3] text-[#18181b] hover:bg-[#5ca45b]'
            }`}
          >
            <ListOrdered className="h-3 w-3" aria-hidden="true" />
            <span>LOG ({steps.length})</span>
          </button>
        </div>
      </div>

      {/* Live Step Narrative */}
      <div className="border-b-[3px] border-[#18181b] bg-[#f7efe0] px-4 py-2.5">
        <p className="text-base leading-snug text-[#18181b]">
          {currentStep
            ? currentStep.explanation
            : 'Insert a number or run a tree operation to follow line-by-line recursive execution.'}
        </p>
      </div>

      {/* Tab Content */}
      {tab === 'code' ? (
        <div className="arcade-crt custom-scrollbar m-3 overflow-x-auto py-2 font-mono text-xs leading-6">
          <pre className="m-0">
            <code>
              {codeLines.map((line, i) => {
                const lineNum = i + 1;
                const isActive = activeLine === lineNum;
                return (
                  <div
                    key={lineNum}
                    className={`flex items-center px-3 ${
                      isActive
                        ? 'bg-[#f6c945] font-bold text-[#18181b]'
                        : 'text-[#d8e8dc]'
                    }`}
                  >
                    <span
                      className={`mr-4 inline-block w-4 select-none text-right tabular-nums ${
                        isActive ? 'text-[#18181b]' : 'text-[#5ca45b]'
                      }`}
                    >
                      {lineNum}
                    </span>
                    <span className="flex-1 whitespace-pre">{line}</span>
                    {isActive && (
                      <span
                        aria-label="Currently executing line"
                        className="ml-3 border border-[#18181b] bg-[#f4a7b9] px-1.5 py-0.5 font-pixel text-[8px] text-[#18181b]"
                      >
                        ◀ EXEC
                      </span>
                    )}
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      ) : (
        <div className="arcade-crt custom-scrollbar m-3 max-h-[260px] overflow-y-auto p-2.5">
          {steps.length === 0 ? (
            <p className="p-4 text-center font-pixel text-[9px] text-[#d8e8dc]">
              NO STEPS RECORDED YET.
            </p>
          ) : (
            <ol className="space-y-1.5">
              {steps.map((s) => {
                const isCurrent = s.stepIndex === currentStepIndex;
                return (
                  <li key={s.stepIndex}>
                    <button
                      type="button"
                      onClick={() => onSelectStep(s.stepIndex)}
                      className={`flex w-full items-center justify-between gap-2 border-2 px-3 py-1.5 text-left font-mono text-xs ${
                        isCurrent
                          ? 'border-[#18181b] bg-[#f6c945] font-bold text-[#18181b]'
                          : 'border-[#2f4b3b] bg-[#101d15] text-[#d8e8dc] hover:border-[#f4a7b9] hover:text-[#fdf6e3]'
                      }`}
                    >
                      <span className="truncate">
                        <span className="mr-2 tabular-nums opacity-75">
                          {String(s.stepIndex + 1).padStart(2, '0')}.
                        </span>
                        {s.logSummary}
                      </span>
                      <span className="shrink-0 font-pixel text-[8px] tabular-nums opacity-80">
                        D{s.stackFrames.length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
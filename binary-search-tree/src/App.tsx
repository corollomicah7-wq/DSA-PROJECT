import { useCallback, useEffect, useRef, useState } from 'react';
import { CallStackPane } from './components/CallStackPane';
import { CodeTracePane } from './components/CodeTracePane';
import { ArcadeTab, Navbar } from './components/Navbar';
import { OperationControls } from './components/OperationControls';
import { RecursionGuide } from './components/RecursionGuide';
import { TreeCanvas } from './components/TreeCanvas';
import { BSTNode, countNodes } from './lib/bst';
import {
  OperationTrace,
  OperationType,
  generateInsertTrace,
  generateSearchTrace,
  generateTraversalTrace,
} from './lib/recursionTrace';

const EXAMPLE_01_VALUES = [3, 17, 25, 4, 5, 7, 7, 26, 6, 10, 28, 26];

function buildTreeFromValues(values: number[]): BSTNode | null {
  let root: BSTNode | null = null;
  for (const val of values) {
    root = generateInsertTrace(root, val).finalTree;
  }
  return root;
}

export default function App() {
  // Initialize with an EMPTY tree (root = null)
  const [tree, setTree] = useState<BSTNode | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);

  const [trace, setTrace] = useState<OperationTrace | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(800);
  const [codeOperation, setCodeOperation] = useState<OperationType>('insert');
  const [activeTab, setActiveTab] = useState<ArcadeTab>('builder');

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Auto-focus the number input when the page loads
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Playback timer
  useEffect(() => {
    if (!isPlaying || !trace) return;

    if (stepIndex >= trace.steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        if (!trace) return prev;
        const next = Math.min(prev + 1, trace.steps.length - 1);
        if (next >= trace.steps.length - 1) {
          setIsPlaying(false);
        }
        return next;
      });
    }, speed);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, trace, speed]);

  const parseInputInt = (): number | null => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setInputError('Enter an integer value first.');
      inputRef.current?.focus();
      return null;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || Math.abs(parsed) > 9999) {
      setInputError('Please enter an integer between -9999 and 9999.');
      inputRef.current?.focus();
      return null;
    }
    setInputError(null);
    return parsed;
  };

  const startTrace = useCallback((newTrace: OperationTrace) => {
    setTrace(newTrace);
    setCodeOperation(newTrace.operation);
    setStepIndex(0);
    setIsPlaying(true);
  }, []);

  const handleInsert = () => {
    const val = parseInputInt();
    if (val === null) return;

    const newTrace = generateInsertTrace(tree, val);
    setTree(newTrace.finalTree);
    setInputValue('');
    startTrace(newTrace);
    inputRef.current?.focus();
  };

  const handleSearch = () => {
    const val = parseInputInt();
    if (val === null) return;

    const newTrace = generateSearchTrace(tree, val);
    startTrace(newTrace);
  };

  const handleTraversal = (order: 'inorder' | 'preorder' | 'postorder') => {
    setInputError(null);
    const newTrace = generateTraversalTrace(tree, order);
    setActiveTab('traversal');
    startTrace(newTrace);
  };

  const handleClearTree = () => {
    setIsPlaying(false);
    setTree(null);
    setTrace(null);
    setStepIndex(0);
    setCodeOperation('insert');
    setInputError(null);
    setInputValue('');
    setActiveTab('builder');
    inputRef.current?.focus();
  };

  const handleLoadSample = () => {
    setIsPlaying(false);
    const customTree = buildTreeFromValues(EXAMPLE_01_VALUES);
    setTree(customTree);
    setTrace(null);
    setStepIndex(0);
    setCodeOperation('inorder');
    setInputError(null);
    inputRef.current?.focus();
  };

  const handleLoadSkewed = () => {
    setIsPlaying(false);
    const skewed = buildTreeFromValues([10, 20, 30, 40, 50]);
    setTree(skewed);
    setTrace(null);
    setStepIndex(0);
    setCodeOperation('insert');
    setInputError(null);
    inputRef.current?.focus();
  };

  const handleLoadRandom = () => {
    setIsPlaying(false);
    const values = new Set<number>();
    while (values.size < 7) {
      values.add(Math.floor(Math.random() * 90) + 10);
    }
    const randomTree = buildTreeFromValues(Array.from(values));
    setTree(randomTree);
    setTrace(null);
    setStepIndex(0);
    setCodeOperation('insert');
    setInputError(null);
    inputRef.current?.focus();
  };

  const handlePlayPause = useCallback(() => {
    if (!trace) return;
    if (stepIndex >= trace.steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [trace, stepIndex]);

  const handleStepPrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleStepNext = useCallback(() => {
    if (!trace) return;
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(trace.steps.length - 1, prev + 1));
  }, [trace]);

  const handleStepReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleScrub = (index: number) => {
    setIsPlaying(false);
    setStepIndex(index);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (isInput) return;

      if (e.code === 'Space' && trace) {
        e.preventDefault();
        handlePlayPause();
      } else if (e.key === 'ArrowLeft' && trace) {
        e.preventDefault();
        handleStepPrev();
      } else if (e.key === 'ArrowRight' && trace) {
        e.preventDefault();
        handleStepNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [trace, handlePlayPause, handleStepPrev, handleStepNext]);

  const currentStep = trace ? trace.steps[stepIndex] ?? null : null;
  const hasNodes = countNodes(tree) > 0;
  const isDone = Boolean(trace) && stepIndex >= (trace?.steps.length ?? 0) - 1;

  const statusLabel = trace
    ? isDone
      ? `${trace.operation.toUpperCase()} DONE!`
      : `${trace.operation.toUpperCase()} ${stepIndex + 1}/${trace.steps.length}`
    : hasNodes
      ? 'READY'
      : 'EMPTY TREE';

  return (
    <div className="flex min-h-screen flex-col text-[#18181b]">
      <Navbar
        onClearTree={handleClearTree}
        hasNodes={hasNodes}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        statusLabel={statusLabel}
      />

      {/* Dual-Pane Arcade Workbench */}
      <main id="workbench" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left / Main Pane: CRT Tree Monitor */}
          <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
            <TreeCanvas
              tree={tree}
              currentStep={currentStep}
              onLoadSample={handleLoadSample}
              speedMs={speed}
            />

            {activeTab === 'trace' && (
              <CodeTracePane
                operation={codeOperation}
                steps={trace?.steps ?? []}
                currentStepIndex={stepIndex}
                onSelectStep={handleScrub}
              />
            )}
          </div>

          {/* Right Sidebar: BST Controls + Call Stack Log */}
          <div className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
            <OperationControls
              inputValue={inputValue}
              onInputChange={(val) => {
                setInputValue(val);
                if (inputError) setInputError(null);
              }}
              inputRef={inputRef}
              inputError={inputError}
              onInsert={handleInsert}
              onSearch={handleSearch}
              onTraversal={handleTraversal}
              activeOperation={trace?.operation ?? null}
              hasTrace={Boolean(trace)}
              stepIndex={stepIndex}
              totalSteps={trace?.steps.length ?? 0}
              isPlaying={isPlaying}
              speed={speed}
              onPlayPause={handlePlayPause}
              onStepPrev={handleStepPrev}
              onStepNext={handleStepNext}
              onStepReset={handleStepReset}
              onScrub={handleScrub}
              onSpeedChange={setSpeed}
              hasNodes={hasNodes}
              onClearTree={handleClearTree}
              onLoadSample={handleLoadSample}
              onLoadSkewed={handleLoadSkewed}
              onLoadRandom={handleLoadRandom}
            />

            <CallStackPane frames={currentStep?.stackFrames ?? []} />
          </div>
        </div>
      </main>

      {/* Educational Reference Section */}
      {(activeTab === 'stack' || activeTab === 'traversal' || activeTab === 'builder') && (
        <RecursionGuide />
      )}

      <footer className="border-t-[3px] border-[#18181b] bg-[#fdf6e3] px-4 py-5 text-center font-pixel text-[9px] text-[#18181b] sm:px-6">
        <p>RECURSIONTREE · BINARY SEARCH TREE &amp; CALL STACK VISUALIZER</p>
      </footer>
    </div>
  );
}
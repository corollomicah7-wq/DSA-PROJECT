import { ArrowDownLeft, ArrowDownRight, GitFork } from 'lucide-react';
import { BSTNode, computeTreeLayout, countNodes, treeHeight } from '../lib/bst';
import { TraceStep } from '../lib/recursionTrace';

interface TreeCanvasProps {
  tree: BSTNode | null;
  currentStep: TraceStep | null;
  onLoadSample: () => void;
  speedMs?: number;
}

export function TreeCanvas({
  tree,
  currentStep,
  onLoadSample,
  speedMs,
}: TreeCanvasProps) {
  const displayTree = currentStep ? currentStep.treeSnapshot : tree;
  const nodeCount = countNodes(displayTree);
  const height = treeHeight(displayTree);

  const layout = computeTreeLayout(displayTree);
  const activeEdge = currentStep?.activeEdge ?? null;

  // Compute phantom null target if the current step is probing a null child or null root
  let nullProbe: {
    x: number;
    y: number;
    fromX: number | null;
    fromY: number | null;
    direction: 'left' | 'right' | 'root';
    isBaseCase: boolean;
  } | null = null;

  if (currentStep && activeEdge && activeEdge.toId === null) {
    if (activeEdge.fromId === null) {
      nullProbe = {
        x: 0,
        y: 24,
        fromX: null,
        fromY: null,
        direction: 'root',
        isBaseCase: currentStep.phase === 'BASE_CASE',
      };
    } else {
      const parentPos = layout.nodeMap.get(activeEdge.fromId);
      if (parentPos) {
        const offsetX = activeEdge.direction === 'left' ? -64 : 64;
        nullProbe = {
          x: parentPos.x + offsetX,
          y: parentPos.y + 88,
          fromX: parentPos.x,
          fromY: parentPos.y,
          direction: activeEdge.direction,
          isBaseCase: currentStep.phase === 'BASE_CASE',
        };
      }
    }
  }

  // Expand viewBox to include any phantom null probe node
  let minX = layout.bounds.minX;
  let maxX = layout.bounds.maxX;
  let minY = layout.bounds.minY;
  let maxY = layout.bounds.maxY;

  if (nullProbe) {
    minX = Math.min(minX, nullProbe.x - 80);
    maxX = Math.max(maxX, nullProbe.x + 80);
    minY = Math.min(minY, nullProbe.y - 60);
    maxY = Math.max(maxY, nullProbe.y + 80);
  }

  const viewBox = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;

  const isTraversal =
    currentStep?.operation === 'inorder' ||
    currentStep?.operation === 'preorder' ||
    currentStep?.operation === 'postorder';

  const waitingSet = new Set(currentStep?.waitingNodeIds ?? []);
  const visitedList = currentStep?.visitedNodeIds ?? [];
  const visitedSet = new Set(visitedList);

  const showEmptyPlaceholder = !displayTree && !nullProbe;

  const traversalMeta =
    currentStep?.operation === 'inorder'
      ? { label: 'INORDER (LTR):', rule: 'Left · Root · Right' }
      : currentStep?.operation === 'preorder'
        ? { label: 'PREORDER (VLR):', rule: 'Root · Left · Right' }
        : { label: 'POSTORDER (LRV):', rule: 'Left · Right · Root' };

  return (
    <section
      aria-label="Binary Search Tree canvas"
      className="arcade-box flex min-h-[420px] flex-1 flex-col overflow-hidden bg-[#fdf6e3] lg:min-h-[540px]"
    >
      {/* Canvas Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#18181b] bg-[#f6c945] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 font-pixel text-[10px] text-[#18181b]">
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          <span>TREE MONITOR</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">NODES: {nodeCount}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">HEIGHT: {height}</span>
        </div>

        <div className="flex items-center gap-2 font-pixel text-[9px] text-[#18181b]">
          {currentStep?.comparisonText ? (
            <span className="inline-flex items-center gap-1.5 border-2 border-[#18181b] bg-[#fdf6e3] px-2 py-1">
              {activeEdge?.direction === 'left' && (
                <ArrowDownLeft className="h-3.5 w-3.5 text-[#18181b]" aria-hidden="true" />
              )}
              {activeEdge?.direction === 'right' && (
                <ArrowDownRight className="h-3.5 w-3.5 text-[#18181b]" aria-hidden="true" />
              )}
              <span>{currentStep.comparisonText}</span>
            </span>
          ) : (
            <span className="border-2 border-[#18181b] bg-[#fdf6e3]/80 px-2 py-1">
              {displayTree ? 'READY' : 'ROOT = NULL'}
            </span>
          )}
        </div>
      </div>

      {/* Interactive CRT SVG Stage */}
      <figure className="arcade-crt relative m-3 flex flex-1 flex-col items-center justify-center overflow-hidden p-4">
        {showEmptyPlaceholder ? (
          <div className="flex max-w-md flex-col items-center text-center">
            <div
              aria-hidden="true"
              className="mb-4 flex h-16 w-16 items-center justify-center border-[3px] border-dashed border-[#f6c945] bg-[#101d15] font-pixel text-[10px] text-[#f6c945]"
            >
              NULL
            </div>
            <p className="font-pixel text-[11px] leading-relaxed text-[#fdf6e3]">
              TREE IS EMPTY. INSERT A ROOT VALUE.
            </p>
            <p className="mt-2 text-lg leading-snug text-[#d8e8dc]">
              Type an integer above and press Enter to start{' '}
              <code className="text-[#5ca45b]">insert(null, val)</code>.
            </p>
            <button
              type="button"
              onClick={onLoadSample}
              className="arcade-btn mt-4 bg-[#f6c945] px-4 py-2 text-[10px] text-[#18181b] hover:brightness-105"
            >
              LOAD 7-NODE SAMPLE
            </button>
          </div>
        ) : (
          <svg
            viewBox={viewBox}
            className="h-full max-h-[470px] w-full select-none"
            role="img"
            aria-label={`Binary search tree with ${nodeCount} nodes`}
          >
            {/* Existing Edges */}
            <g aria-label="Tree branches">
              {layout.edges.map((edge) => {
                const isEdgeActive =
                  activeEdge &&
                  activeEdge.fromId === edge.fromId &&
                  activeEdge.toId === edge.toId;
                const isPendingLink = currentStep?.pendingLinkNodeId === edge.toId;

                const midX = (edge.x1 + edge.x2) / 2;
                const midY = (edge.y1 + edge.y2) / 2;

                return (
                  <g key={edge.id}>
                    <line
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={
                        isPendingLink
                          ? '#5ca45b'
                          : isEdgeActive
                            ? '#f6c945'
                            : '#4c6b58'
                      }
                      strokeWidth={isEdgeActive || isPendingLink ? 3.5 : 2.5}
                      strokeDasharray={isPendingLink ? '6 4' : '5 4'}
                    />
                    {isEdgeActive && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x={-13}
                          y={-11}
                          width={26}
                          height={22}
                          fill="#f6c945"
                          stroke="#18181b"
                          strokeWidth={2}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[#18181b] font-mono text-[11px] font-bold"
                        >
                          {edge.direction === 'left' ? 'L' : 'R'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Phantom Null Probe Edge + Node */}
            {nullProbe && (
              <g aria-label="Null pointer base case target">
                {nullProbe.fromX !== null && nullProbe.fromY !== null && (
                  <line
                    x1={nullProbe.fromX}
                    y1={nullProbe.fromY}
                    x2={nullProbe.x}
                    y2={nullProbe.y}
                    stroke={nullProbe.isBaseCase ? '#5ca45b' : '#f6c945'}
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                  />
                )}
                <g transform={`translate(${nullProbe.x}, ${nullProbe.y})`}>
                  <rect
                    x={-28}
                    y={-18}
                    width={56}
                    height={36}
                    fill="#101d15"
                    stroke={nullProbe.isBaseCase ? '#5ca45b' : '#f6c945'}
                    strokeWidth={2.5}
                    strokeDasharray="4 3"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`font-mono text-[12px] font-bold ${
                      nullProbe.isBaseCase ? 'fill-[#5ca45b]' : 'fill-[#f6c945]'
                    }`}
                  >
                    null
                  </text>
                  <text
                    y={32}
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-bold tracking-wider ${
                      nullProbe.isBaseCase ? 'fill-[#5ca45b]' : 'fill-[#f6c945]'
                    }`}
                  >
                    {nullProbe.isBaseCase ? 'BASE CASE' : 'PROBING'}
                  </text>
                </g>
              </g>
            )}

            {/* Tree Nodes */}
            <g aria-label="Tree nodes">
              {layout.nodes.map((node) => {
                const isActive = currentStep?.activeNodeId === node.id;
                const isWaiting = waitingSet.has(node.id);
                const isNew = currentStep?.newlyCreatedNodeId === node.id;
                const isFound = currentStep?.foundNodeId === node.id;
                const visitIndex = visitedList.indexOf(node.id);
                const isVisited = visitedSet.has(node.id);

                let fill = '#f6c945';
                let stroke = '#18181b';
                let strokeWidth = 3;
                let strokeDasharray: string | undefined;
                let textFill = 'fill-[#18181b]';
                let stateTag: string | null = null;
                let stateTagColor = 'fill-[#fdf6e3]';

                if (isVisited && !isActive && !isFound) {
                  fill = '#5ca45b';
                  stroke = '#18181b';
                  textFill = 'fill-[#18181b]';
                  if (isTraversal && visitIndex >= 0) {
                    stateTag = `#${visitIndex + 1}`;
                    stateTagColor = 'fill-[#5ca45b]';
                  }
                }

                if (isWaiting) {
                  fill = '#18181b';
                  stroke = '#f6c945';
                  strokeWidth = 3;
                  strokeDasharray = '5 3';
                  textFill = 'fill-[#f6c945]';
                  stateTag = 'WAIT';
                  stateTagColor = 'fill-[#f6c945]';
                }

                if (isNew) {
                  fill = '#5ca45b';
                  stroke = '#fdf6e3';
                  strokeWidth = 3.5;
                  textFill = 'fill-[#18181b]';
                  stateTag = 'NEW';
                  stateTagColor = 'fill-[#5ca45b]';
                }

                if (isFound) {
                  fill = '#f4a7b9';
                  stroke = '#18181b';
                  strokeWidth = 3.5;
                  textFill = 'fill-[#18181b]';
                  stateTag = 'FOUND';
                  stateTagColor = 'fill-[#f4a7b9]';
                }

                if (isActive && !isNew && !isFound) {
                  fill = '#fdf6e3';
                  stroke = '#f6c945';
                  strokeWidth = 3.5;
                  textFill = 'fill-[#18181b]';
                  stateTag = 'ACTIVE';
                  stateTagColor = 'fill-[#f6c945]';
                }

                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    {(isActive || isNew || isFound) && (
                      <rect
                        x={-30}
                        y={-30}
                        width={60}
                        height={60}
                        fill="none"
                        stroke={fill}
                        strokeOpacity={0.45}
                        strokeWidth={3}
                      />
                    )}

                    <rect
                      x={-24}
                      y={-24}
                      width={48}
                      height={48}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDasharray}
                    />

                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`font-mono text-[15px] font-bold ${textFill}`}
                    >
                      {node.val}
                    </text>

                    {node.depth === 0 && !stateTag && (
                      <text
                        y={-34}
                        textAnchor="middle"
                        className="font-mono text-[10px] font-bold fill-[#f6c945]"
                      >
                        ROOT
                      </text>
                    )}

                    {stateTag && (
                      <text
                        y={38}
                        textAnchor="middle"
                        className={`font-mono text-[10px] font-bold tracking-wider ${stateTagColor}`}
                      >
                        {stateTag}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </figure>

      {/* Bottom Traversal Sequence Chip Strip */}
      {isTraversal && currentStep && (
        <div className="mx-3 mb-3 flex flex-wrap items-center justify-between gap-2 border-t-[3px] border-[#18181b] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-[9px] text-[#18181b]">
              {traversalMeta.label}
            </span>
            {currentStep.traversalOutput.length === 0 ? (
              <span className="border-2 border-[#18181b] bg-[#f7efe0] px-2.5 py-1 font-mono text-xs font-bold text-[#18181b]/60">
                empty
              </span>
            ) : (
              currentStep.traversalOutput.map((val, idx) => (
                <span
                  key={`${val}-${idx}`}
                  className="arcade-box bg-[#f6c945] px-2.5 py-1 font-mono text-xs font-bold text-[#18181b] tabular-nums"
                >
                  {val}
                </span>
              ))
            )}
          </div>
          <span className="font-mono text-xs font-bold text-[#18181b]/80">
            {traversalMeta.rule}
          </span>
        </div>
      )}

      {/* Canvas Footer Legend + Speed Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-[#18181b] bg-[#f7efe0] px-4 py-2 font-pixel text-[9px] text-[#18181b]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 border-2 border-[#18181b] bg-[#f6c945]"
            />
            <span>NODE</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 border-2 border-[#18181b] bg-[#5ca45b]"
            />
            <span>VISITED</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 border-2 border-[#18181b] bg-[#f4a7b9]"
            />
            <span>FOUND</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 border-2 border-[#18181b] bg-[#d95d47]"
            />
            <span>DELETE/MISS</span>
          </span>
        </div>

        {typeof speedMs === 'number' && (
          <span className="tabular-nums text-[#18181b]/85">
            SPEED: {speedMs}ms
          </span>
        )}
      </div>
    </section>
  );
}
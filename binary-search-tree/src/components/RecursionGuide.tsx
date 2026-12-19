export function RecursionGuide() {
  return (
    <section
      aria-label="Recursion and BST educational reference"
      className="mx-auto max-w-[1440px] border-t-[3px] border-[#18181b] px-4 py-10 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Stack Frames Anatomy */}
        <article
          id="stack-guide"
          className="arcade-box scroll-mt-24 overflow-hidden bg-[#fdf6e3]"
        >
          <div className="border-b-[3px] border-[#18181b] bg-[#f4a7b9] px-4 py-2.5">
            <h2 className="font-pixel text-[10px] leading-relaxed text-[#18181b]">
              01. STACK FRAMES
            </h2>
          </div>
          <div className="space-y-3 p-4 text-base leading-snug text-[#18181b]">
            <p>
              Every recursive call pushes a new{' '}
              <strong className="font-bold">activation frame</strong> holding its{' '}
              <code className="border border-[#18181b] bg-[#f7efe0] px-1 font-mono text-xs font-bold">
                node
              </code>{' '}
              parameter and comparison state. While waiting on a child call, the parent
              frame stays paused in{' '}
              <code className="border border-[#18181b] bg-[#18181b] px-1.5 py-0.5 font-mono text-xs font-bold text-[#f6c945]">
                WAITING
              </code>
              .
            </p>
            <p>
              Hitting a{' '}
              <code className="border border-[#18181b] bg-[#f4a7b9] px-1.5 py-0.5 font-mono text-xs font-bold">
                BASE CASE
              </code>{' '}
              (like <code className="font-mono font-bold">node === null</code>) pops the
              frame and unwinds returns back up the stack until empty.
            </p>
          </div>
        </article>

        {/* Traversals Comparison */}
        <article
          id="traversals-guide"
          className="arcade-box scroll-mt-24 overflow-hidden bg-[#fdf6e3]"
        >
          <div className="border-b-[3px] border-[#18181b] bg-[#f6c945] px-4 py-2.5">
            <h2 className="font-pixel text-[10px] leading-relaxed text-[#18181b]">
              02. TRAVERSALS
            </h2>
          </div>
          <dl className="space-y-3 p-4 text-base text-[#18181b]">
            <div className="border-b-2 border-[#18181b]/20 pb-2.5">
              <dt className="font-pixel text-[9px] text-[#18181b]">
                IN-ORDER (L → V → R)
              </dt>
              <dd className="mt-1 leading-snug text-[#18181b]/85">
                Visits the left subtree, then the node, then the right subtree—yielding
                sorted keys on a valid BST.
              </dd>
            </div>
            <div className="border-b-2 border-[#18181b]/20 pb-2.5">
              <dt className="font-pixel text-[9px] text-[#18181b]">
                PRE-ORDER (V → L → R)
              </dt>
              <dd className="mt-1 leading-snug text-[#18181b]/85">
                Processes each frame as it pushes, ideal for cloning or serializing a tree
                top-down.
              </dd>
            </div>
            <div>
              <dt className="font-pixel text-[9px] text-[#18181b]">
                POST-ORDER (L → R → V)
              </dt>
              <dd className="mt-1 leading-snug text-[#18181b]/85">
                Waits for both subtrees to pop before visiting, great for height
                calculations or deletion.
              </dd>
            </div>
          </dl>
        </article>

        {/* Keyboard Shortcuts */}
        <article
          id="shortcuts-guide"
          className="arcade-box scroll-mt-24 overflow-hidden bg-[#fdf6e3]"
        >
          <div className="border-b-[3px] border-[#18181b] bg-[#5ca45b] px-4 py-2.5">
            <h2 className="font-pixel text-[10px] leading-relaxed text-[#18181b]">
              03. KEYBOARD CONTROLS
            </h2>
          </div>
          <div className="space-y-3 p-4 text-base text-[#18181b]">
            <p className="leading-snug text-[#18181b]/85">
              Step through call frames directly with arcade-style shortcuts while watching
              variables update.
            </p>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center justify-between border-b-2 border-[#18181b]/15 pb-2">
                <span>Insert typed value</span>
                <kbd className="arcade-btn bg-[#f6c945] px-2 py-1 text-[8px] text-[#18181b]">
                  ENTER
                </kbd>
              </li>
              <li className="flex items-center justify-between border-b-2 border-[#18181b]/15 pb-2">
                <span>Play / Pause playback</span>
                <kbd className="arcade-btn bg-[#f6c945] px-2 py-1 text-[8px] text-[#18181b]">
                  SPACE
                </kbd>
              </li>
              <li className="flex items-center justify-between border-b-2 border-[#18181b]/15 pb-2">
                <span>Step prev / next</span>
                <span className="flex items-center gap-1.5">
                  <kbd className="arcade-btn bg-[#fdf6e3] px-2 py-1 text-[8px] text-[#18181b]">
                    ←
                  </kbd>
                  <kbd className="arcade-btn bg-[#fdf6e3] px-2 py-1 text-[8px] text-[#18181b]">
                    →
                  </kbd>
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>Focus number input</span>
                <kbd className="arcade-btn bg-[#f4a7b9] px-2 py-1 text-[8px] text-[#18181b]">
                  /
                </kbd>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
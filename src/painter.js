// Paints the bold parts onto the page. The page's own HTML is never changed:
// letters are marked with the CSS Custom Highlight API and styled in content.css.
//
// Chrome re-checks every marked word whenever one of them changes, so marking a
// whole long page makes it stutter. Only blocks of text near the screen are marked.
(() => {
  const HIGHLIGHT_NAME = "stembold";
  const LATIN_LETTER = /\p{Script=Latin}/u;

  // How far beyond the screen to paint: one screen height above and below.
  // scrollMargin does the same inside scrolling panels, such as chat windows.
  const NEAR_SCREEN = { rootMargin: "100% 0px", scrollMargin: "100% 0px" };

  // Tags that sit inside a line of text. Every other element is its own block.
  const INLINE_TAGS = new Set([
    "a", "abbr", "b", "bdi", "bdo", "big", "cite", "code", "data", "del", "dfn", "em", "font",
    "i", "ins", "kbd", "label", "mark", "nobr", "q", "s", "samp", "small", "span", "strike",
    "strong", "sub", "sup", "time", "tt", "u", "var",
  ]);

  const { findBoldParts } = globalThis.StemboldSplit;
  const filter = globalThis.StemboldFilter;

  const highlight = new Highlight();
  const rangesByBlock = new Map();
  const nearScreen = new Set();
  const boxless = new WeakSet(); // Blocks with "display: contents", which have no position.
  const added = new Set();
  const touched = new Set();
  let frameRequest = 0;
  let running = false;

  const isPartOfLine = (element) => INLINE_TAGS.has(element.localName) || boxless.has(element);

  const blockOf = (node) => {
    let element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    while (element?.parentElement && isPartOfLine(element)) element = element.parentElement;
    return element;
  };

  // Visits the block's own text, but not text that belongs to a block inside it.
  const ownTextOf = (block) =>
    document.createTreeWalker(block, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => {
      if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      return isPartOfLine(node) ? NodeFilter.FILTER_SKIP : NodeFilter.FILTER_REJECT;
    });

  const rangesFor = (textNode) =>
    findBoldParts(textNode.data).map(
      ({ start, end }) =>
        new StaticRange({
          startContainer: textNode,
          startOffset: start,
          endContainer: textNode,
          endOffset: end,
        }),
    );

  const clearBlock = (block) => {
    rangesByBlock.get(block)?.forEach((range) => highlight.delete(range));
    rangesByBlock.delete(block);
  };

  const paintBlock = (block, canBold) => {
    clearBlock(block);
    const ranges = [];
    const walker = ownTextOf(block);
    while (walker.nextNode()) {
      const textNode = walker.currentNode;
      if (LATIN_LETTER.test(textNode.data) && canBold(textNode.parentElement)) {
        ranges.push(...rangesFor(textNode));
      }
    }
    if (ranges.length === 0) return;
    ranges.forEach((range) => highlight.add(range));
    rangesByBlock.set(block, ranges);
  };

  // A block without a box never counts as near the screen, so its parent takes over its text.
  const handToParent = (block, canBold) => {
    boxless.add(block);
    screenObserver.unobserve(block);
    const parent = blockOf(block);
    screenObserver.observe(parent);
    if (nearScreen.has(parent)) paintBlock(parent, canBold);
  };

  const screenObserver = new IntersectionObserver((entries) => {
    const canBold = filter.create();
    entries.forEach(({ target, isIntersecting, boundingClientRect: { width, height } }) => {
      if (isIntersecting) {
        nearScreen.add(target);
        paintBlock(target, canBold);
        return;
      }
      nearScreen.delete(target);
      clearBlock(target);
      if (!target.isConnected) {
        screenObserver.unobserve(target);
      } else if (width === 0 && height === 0 && getComputedStyle(target).display === "contents") {
        handToParent(target, canBold);
      }
    });
  }, NEAR_SCREEN);

  const watchText = (root) => {
    if (root.nodeType === Node.TEXT_NODE) {
      if (LATIN_LETTER.test(root.data)) screenObserver.observe(blockOf(root));
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let previous = null;
    while (walker.nextNode()) {
      if (!LATIN_LETTER.test(walker.currentNode.data)) continue;
      const block = blockOf(walker.currentNode);
      if (block !== previous) screenObserver.observe(block);
      previous = block;
    }
  };

  const handlePageChanges = () => {
    frameRequest = 0;
    const isOnPage = (node) => node.isConnected;
    const newNodes = [...added].filter(isOnPage);
    const changedBlocks = new Set([...touched].filter(isOnPage).map(blockOf));
    added.clear();
    touched.clear();

    newNodes.forEach(watchText);
    const canBold = filter.create();
    changedBlocks.forEach((block) => {
      if (nearScreen.has(block)) paintBlock(block, canBold);
    });
  };

  const pageObserver = new MutationObserver((mutations) => {
    mutations.forEach(({ type, target, addedNodes }) => {
      touched.add(target);
      if (type === "characterData") added.add(target);
      addedNodes.forEach((node) => added.add(node));
    });
    if (frameRequest === 0) frameRequest = requestAnimationFrame(handlePageChanges);
  });

  const start = () => {
    if (running) return;
    running = true;
    CSS.highlights.set(HIGHLIGHT_NAME, highlight);
    watchText(document.body);
    // Watch <html>, not <body>: some sites replace the whole body when you navigate.
    pageObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  };

  const stop = () => {
    if (!running) return;
    running = false;
    pageObserver.disconnect();
    screenObserver.disconnect();
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    [added, touched, nearScreen, rangesByBlock, highlight].forEach((store) => store.clear());
    CSS.highlights.delete(HIGHLIGHT_NAME);
  };

  globalThis.StemboldPainter = Object.freeze({ start, stop });
})();

// The demo box uses the extension's own rule (split.js) to decide what is bold.
(() => {
  const HIGHLIGHT_NAME = "stembold-demo";
  const SHOW_CHANGE_AFTER_MS = 1200;

  if (!globalThis.Highlight || !globalThis.StemboldSplit) return; // Older browser: plain text.

  const demo = document.getElementById("demo");
  const toggle = document.getElementById("switch");

  const rangesFor = (textNode) =>
    globalThis.StemboldSplit.findBoldParts(textNode.data).map(({ start, end }) => {
      const range = new Range();
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      return range;
    });

  const paint = () => {
    const ranges = [];
    const walker = document.createTreeWalker(demo, NodeFilter.SHOW_TEXT);
    while (toggle.checked && walker.nextNode()) {
      const textNode = walker.currentNode;
      if (!textNode.parentElement.closest("code")) ranges.push(...rangesFor(textNode));
    }
    CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges));
  };

  // Load plain, then switch on once, so visitors see the difference.
  const showChange = setTimeout(() => {
    toggle.checked = true;
    paint();
  }, SHOW_CHANGE_AFTER_MS);

  toggle.addEventListener("change", () => {
    clearTimeout(showChange);
    paint();
  });
  demo.addEventListener("input", paint);
  document.getElementById("switch-row").hidden = false;
})();

// The demo box uses the extension's own rule (split.js) to decide what is bold.
// Safari ignores text-shadow on highlights but paints their colour. So two see-through
// copies of the text sit a hairline left and right, and only the word starts get colour.
(() => {
  const HIGHLIGHT_NAME = "stembold-demo";
  const SHOW_CHANGE_AFTER_MS = 1200;

  if (!globalThis.Highlight || !globalThis.StemboldSplit) return; // Older browser: plain text.

  const demo = document.getElementById("demo");
  const toggle = document.getElementById("switch");

  // A copy keeps the demo's attributes, so its lines break in the same places and an
  // installed Stembold skips it too. Not inert: Safari paints no highlights on inert text.
  const addCopy = (side) => {
    const copy = demo.cloneNode(true);
    copy.removeAttribute("id");
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    copy.classList.add("copy", side);
    demo.after(copy);
    return copy;
  };
  const copies = ["left", "right"].map(addCopy);

  const rangesFor = (textNode) =>
    globalThis.StemboldSplit.findBoldParts(textNode.data).map(({ start, end }) => {
      const range = new Range();
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      return range;
    });

  const rangesIn = (element) => {
    const ranges = [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const textNode = walker.currentNode;
      if (!textNode.parentElement.closest("code")) ranges.push(...rangesFor(textNode));
    }
    return ranges;
  };

  const paint = () => {
    for (const copy of copies) copy.replaceChildren(...demo.cloneNode(true).childNodes);
    const ranges = toggle.checked ? copies.flatMap(rangesIn) : [];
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

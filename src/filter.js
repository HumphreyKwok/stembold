// Decides which text on a page is left alone: code, editable areas, text that is
// already bold, icons, maths, and other languages that use the Latin alphabet.
(() => {
  const SKIP_SELECTOR = [
    // Code
    "pre", "code", "kbd", "samp", "tt", "var",
    ".CodeMirror", ".cm-editor", ".monaco-editor", ".ace_editor", ".hljs",
    // Not readable text
    "head", "script", "style", "noscript", "template", "svg", "math", "canvas",
    ".katex", ".MathJax", "mjx-container",
    // Typing areas
    "input", "textarea", "select", '[role="textbox"]',
  ].join(",");

  const CODE_FONT = /mono(?!type)|courier|consolas|menlo|monaco|inconsolata|\bcode\b/i;
  const GENERIC_CODE_FONTS = new Set(["monospace", "ui-monospace"]);
  const ICON_FONT = /icon|symbol|awesome|glyph/i;
  const BOLD_WEIGHT = 600;

  const fontNames = (fontFamily) =>
    fontFamily.split(",").map((name) => name.trim().replace(/^["']|["']$/g, ""));

  const isCodeFont = (names) =>
    CODE_FONT.test(names[0]) || names.some((name) => GENERIC_CODE_FONTS.has(name.toLowerCase()));

  // Fonts used only as a fallback, such as "Segoe UI Symbol", do not count.
  const isIconFont = (names) => ICON_FONT.test(names[0]);

  // Gradient text is see-through, so a shadow in the text colour would cover it.
  const isSeeThrough = (style) => style.webkitTextFillColor === "rgba(0, 0, 0, 0)";

  const isOtherLatinLanguage = (tag) => {
    if (!tag) return false;
    try {
      const { language, script } = new Intl.Locale(tag.trim().replaceAll("_", "-")).maximize();
      return language !== "en" && script === "Latn";
    } catch {
      return false; // Not a valid language tag, so treat the page as unmarked.
    }
  };

  const canBold = (element) => {
    if (element.isContentEditable || element.closest(SKIP_SELECTOR)) return false;
    if (isOtherLatinLanguage(element.closest("[lang]")?.getAttribute("lang"))) return false;

    const style = getComputedStyle(element);
    if (Number(style.fontWeight) >= BOLD_WEIGHT || isSeeThrough(style)) return false;

    const names = fontNames(style.fontFamily);
    return !isCodeFont(names) && !isIconFont(names);
  };

  // One filter per pass: remembers answers, because many pieces of text share a parent.
  const create = () => {
    const answers = new Map();
    return (element) => {
      if (!answers.has(element)) answers.set(element, canBold(element));
      return answers.get(element);
    };
  };

  globalThis.StemboldFilter = Object.freeze({ create });
})();

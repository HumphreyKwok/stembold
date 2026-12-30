![Stembold. The same sentence with the switch off, then on: the start of each English word turns bold and code stays the same.](media/banner.png)

# Stembold

A Chrome extension that bolds the start of English words on any web page, so each word is easier to
pick out. Made for people who read English as a second language.

**[Add to Chrome][store]** · [Try the live demo](https://stembold.hinzik.dev)

[store]: https://chromewebstore.google.com/detail/stembold-bold-the-start-o/alaaaancnbfambjiogmjfdboeijhmnag

![The same paragraph without and with Stembold](media/compare.png)

## What it does

- Bolds each word up to its ending: **clear**ly, **effect**ively, **inform**ation. Words of up to
  four letters are fully bold, and words with no known ending are about half bold.
- Leaves alone code, anything you type into, web addresses, and text that is already bold.
- Works on English inside Chinese, Japanese and Korean pages. Leaves alone text marked as another
  language that uses the Latin alphabet, such as French.
- Keeps every line where it was. The page's own HTML is never changed.
- Switches off for every site, or only for the site you are on, without a reload.

## Install

Open [Stembold in the Chrome Web Store][store] on a computer with Chrome 123 or newer.
Select **Add to Chrome**, then **Add extension**. Reload any tabs that were already open.

### Manual installation from GitHub

1. Download `stembold-1.0.1.zip` from [Releases](https://github.com/HumphreyKwok/stembold/releases)
   and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Reload any tabs that were already open.

## Will it make me read faster?

Do not count on it. The research is small and does not agree:

- A 2025 eye-tracking study of 53 fluent readers found
  [no significant change in eye movements or reading speed](https://pmc.ncbi.nlm.nih.gov/articles/PMC12565662/).
- A 2025 study of 60 English learners found
  [better speed and comprehension](https://tale.razi.ac.ir/article_3914.html), and asked for more
  research.
- Another paper is simply titled
  ["No, Bionic Reading does not work"](https://pubmed.ncbi.nlm.nih.gov/38723450/).

Some people find it more comfortable. Try it, and switch it off if it does not help you.

## Privacy

Stembold collects nothing and makes no network requests. See [PRIVACY.md](PRIVACY.md).

## Check it yourself

There is no build step, no minified code and no dependency. The files here are the files that run.

| File | What it does |
|---|---|
| [`src/split.js`](src/split.js) | Decides which letters of a word are bold |
| [`src/filter.js`](src/filter.js) | Decides which text is left alone |
| [`src/painter.js`](src/painter.js) | Marks the letters and follows page changes |
| [`src/content.css`](src/content.css) | How the marked letters look |
| [`src/settings.js`](src/settings.js) | Stores the two switches |
| [`src/content.js`](src/content.js) | Starts and stops the painter |
| [`popup/`](popup) | The window with the switches |

**Permissions**

| Permission | Why |
|---|---|
| Read and change data on all websites | To restyle English text on any page you open |
| `storage` | To remember the two switches on your computer |
| `activeTab` | To show the current site's name next to its switch |

**No network code.** This finds nothing:

```sh
grep -rnE "fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(|eval|innerHTML" src popup
```

**The package matches the source.** This rebuilds the release file and prints its SHA-256, which
should equal the one on the release page:

```sh
scripts/package.sh
```

**The bold rule.** This prints how the rule splits a set of sample words and sentences:

```sh
node scripts/check-split.mjs
```

## Speed

Only text within one screen of what you can see is marked, so long pages stay smooth. Measured in
headless Chrome on one Mac, on a 51,000-word page:

| | Without Stembold | With Stembold |
|---|---|---|
| Script time when the page opens | none | about 5 ms |
| Work per frame while text streams in | about 2 ms | about 4 ms |
| Work per frame while scrolling fast | under 1 ms | about 5 ms |

A smooth frame at 60 per second has 16.7 ms to spend.

## Limits

- Google Docs and PDFs do not work: Chrome does not expose their text as page text.
- Pages that are one big editor, and sites that set normal text in a code font, are left alone.
- Text inside some web components (shadow DOM) stays normal.
- Printing bolds only the part of the page near your screen.

## Licence

[MIT](LICENSE). The banner is set in [Literata](https://github.com/googlefonts/literata), under the
SIL Open Font License.

Not affiliated with Bionic Reading, which is a registered trademark of its owner.

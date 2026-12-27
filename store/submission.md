# Chrome Web Store submission

The exact text and files used for the store listing.

## Steps

1. Register once at https://chrome.google.com/webstore/devconsole. Google charges a one-time fee
   and requires 2-Step Verification. The account's email address cannot be changed later.
2. Run `scripts/package.sh`, or download the zip from the matching GitHub release.
3. Click **Add new item** and upload `stembold-1.0.1.zip`.
4. Fill in the tabs with the text below.
5. Click **Submit for review**.

Google says most reviews take a few days, and some take a few weeks. New developers and extensions
that run on all sites can take longer.

## Store listing tab

The name and summary cannot be edited in the dashboard. They come from `name` and `description` in
`manifest.json`, so changing them means uploading a new package.

**Name:** Stembold: bold the start of English words

**Summary:** For people who read English as a second language. Bolds the start of each word so it is easier to pick out. Leaves code alone.

**Description**

```
Stembold bolds the start of English words on any web page, so each word is easier to pick out. It is made for people who read English as a second language.

What it does
- Bolds each word up to its ending, such as "clear" in "clearly" and "inform" in "information".
- Leaves code alone, along with anything you type into, web addresses, and text that is already bold.
- Works on English words inside Chinese, Japanese and Korean pages.
- Keeps every line where it was, so the page does not jump.
- Switches off for every site, or only for the site you are on, without a reload.

Private by design
- No data collected, no network requests, no account, no ads.
- Open source, with no build step: https://github.com/HumphreyKwok/stembold

Good to know
- It does not work in Google Docs or PDFs.
- Research on this style of bolding is mixed. Some people find it more comfortable; it may not make you faster.
- Reload tabs that were already open when you installed it.
```

**Category:** Accessibility

**Language:** English

**Official URL:** https://stembold.hinzik.dev (first verify it in Google Search Console)

**Homepage URL:** https://stembold.hinzik.dev

**Support URL:** https://github.com/HumphreyKwok/stembold/issues

| Image | File |
|---|---|
| Screenshots, in this order | `screenshot-1-compare.png`, `screenshot-2-code.png`, `screenshot-3-switches.png` |
| Small promo tile | `small-tile-440x280.png` |
| Marquee promo tile | `marquee-1400x560.png` |

The store icon comes from the zip.

## Privacy tab

**Single purpose**

```
Bold the start of English words on web pages to make them easier to read.
```

**storage justification**

```
Remembers two settings on the user's computer: whether the extension is on, and the sites where the user switched it off.
```

**activeTab justification**

```
When the user opens the popup, shows the current site's name next to the switch that turns the extension off for that site.
```

**Host permission justification** (below activeTab; covers access to all sites)

```
The extension restyles English text on whichever pages the user reads, so its content script has to run on all sites. Page text is processed inside the browser. It is never stored or sent anywhere.
```

**Remote code:** No, I am not using remote code.

**Data usage:** tick none of the data types, then tick all the certification statements.

**Privacy policy URL:** https://github.com/HumphreyKwok/stembold/blob/main/PRIVACY.md

## Distribution tab

Free, public, all regions.

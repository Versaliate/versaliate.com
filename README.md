# versaliate.com

Official Versalox site with a playable Windows prototype, in-game gallery, searchable Codex, development roadmap and four-volume library.

The site is a dependency-free static GitHub Pages project. It supports German, English, French, Spanish and Brazilian Portuguese through dedicated language URLs and a manual language selector.

## Landing-page content and presentation

The site documents the Unity development project (0.5.0) through Era 8. Eras 9 to 14 are plans. LAN co-op is in testing. Only the separate download area describes the older public Windows prototype (0.0.2, single-player Eras 1 and 2). All 36 album scenes are from current game test sessions. Machinery in the field album is staged for inspection.

Landing-page text is rendered directly in each `index.html`, including the English alias. They load `language-nav.js` once for the language selector. `script.js` handles the mobile menu, landscapes, development walkthrough and item search. Shared navigation and responsive game layouts are in `focus.css`. Keep content visible by default in CSS, so a missing script cannot hide entire sections. The header background also works without JavaScript.

When changing the layout, check desktop and mobile views, language navigation, content visibility and the download button in addition to the automated SEO checks below.

## Publishing

The `main` branch is published through GitHub Pages with the custom domain `www.versaliate.com` defined in `CNAME`.

## Search indexing and canonical URLs

The English homepage and Codex overview use `/` and `/codex.html` as their canonical URLs. The existing `/en/` and `/en/codex.html` pages remain accessible for old links and declare those root URLs as canonical. English Codex articles keep their `/en/codex-*.html` URLs.

Navigation, language selectors, `hreflang`, Open Graph URLs, structured-data breadcrumbs and the sitemap use the canonical destinations. The sitemap includes only canonical pages. Keep language alternates reciprocal when adding or editing pages.

Run the dependency-free checks with Node.js:

```sh
node --test tests/versalox.test.cjs tests/seo.test.cjs
```

The checks cover canonical targets, reciprocal language alternates, sitemap consistency, internal navigation and assets, and content parity for the English aliases. After publishing, inspect the affected URLs in Google Search Console; Google must crawl the updated pages before its canonical selection and reports can change.

## Guides and catalog

The [library](index.html#system-paper) offers four guides in English, German, French, Spanish and Brazilian Portuguese. Select a language on the site or on an individual volume.

- [Paper 2.0](assets/papers/versalox-game-and-systems-reference.pdf) follows the settlement at Birch Bank.
- The [player handbook](assets/papers/versalox-handbook.pdf) has 485 PDF checkboxes. Save your own copy to keep your marks.
- The [atlas](assets/papers/versalox-atlas.pdf) links 3,197 catalog records to the Web Codex.
- The [technical reference](assets/papers/versalox-technical-reference.pdf) includes ten tested Versux examples.

The development story covers eight eras. The public 0.0.2 download covers Eras 1–2. Older PDFs retain their direct download addresses outside the current library. The interactive [roadmap](development.html#roadmap), gallery and [catalog](codex.html#catalog) use the selected website language. Each language has 19 articles with current game icons, updated descriptions, search, category filters and links into the catalog.

The catalog has 3,682 records in seven groups. The entries include 139 registered objectives, of which 135 belong to one route. These are catalog counts. They do not establish that a feature has shipped. The gallery offers six albums of six Unity images. The interactive tour illustrates five stages from riverbank to automated workshop. A raised camera shows the river at seed 137. UI captures retain their original language. The Codex batch selector multiplies the inputs and outputs for the requested number of cycles. Station timing stays per batch.

## Release checks

Use only the validated public catalog, public PDFs and selected game captures. Keep generated source records, validation logs, personal saves, builds, editor assets and code from the game outside this repository. Catalog images are content-addressed PNGs from the original game art pipeline. Images are linked by relative path in the JSON. The game project owns the publishing tools.

Run the complete test suite from this checkout with Node.js.

```sh
node --test tests/*.test.cjs
```

Before deployment check the guide links, a recipe in each language, the 14-era view and the gallery and article filters at phone and desktop sizes. After deployment compare the served PDFs and catalog with the staged files and open the custom domain. Changing the game download or release description requires a separate release decision.

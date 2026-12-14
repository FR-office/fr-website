# Building the site

`src/index.html` is the single-page source (all pages and both languages in one file).
`tools/build.js` turns it into separate pages: Hebrew at `/`, English at `/en/`
(capabilities/, projects/, about/, contact/, accessibility/), plus `sitemap.xml`.

    NODE_PATH=$(npm root -g) node tools/build.js           # review build (noindex)
    NODE_PATH=$(npm root -g) node tools/build.js --index   # go-live build

Edit `src/index.html`, run the build, commit the generated pages.

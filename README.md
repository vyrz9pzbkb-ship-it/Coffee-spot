# Coffee Spot by Chefe: website

Single-page, scroll-driven website for **Coffee Spot by Chefe**, a café / pastelaria in Parede, Portugal.

- Pure static files: `index.html` + `css/` + `js/` + `assets/`. **No build step.**
- three.js (procedural 3D coffee cup), GSAP + ScrollTrigger and Lenis smooth scroll, all loaded from jsDelivr.
- Portuguese (pt-PT) by default, with a PT/EN toggle.

```
index.html          page structure, SEO meta, Open Graph, JSON-LD
css/style.css       all styles
js/data.js          ← EDIT THIS: menu, prices, opening hours, links
js/i18n.js          PT / EN texts
js/scene.js         3D scene (cup, saucer, crema, steam, beans, pastel de nata)
js/main.js          loader, scroll animations, counters, menu, language
assets/             favicon, social image, placeholder photos
```

---

## Run it locally

ES modules don't load from `file://`, so serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(or `npx serve .`, or the VS Code "Live Server" extension)

---

## Edit the menu

Open **`js/data.js`** and edit the `MENU` array. Each item looks like:

```js
{
  id: 'pastel-de-nata',
  icon: 'tart',            // cup | glass | mug | tart | cake | toast
  price: 1.3,              // number in euros, or null to hide the price
  name: { pt: 'Pastel de nata', en: 'Pastel de nata' },
  desc: { pt: 'O clássico português.', en: 'The Portuguese classic.' },
  image: null,             // optional, e.g. 'assets/menu/nata.jpg'
},
```

- **TODO:** the items are a starting point and **all prices are `null`** (hidden). Fill in the real prices and adjust the items.
- Add, remove or reorder items freely. The grid adapts.
- Prices are formatted automatically (`1,30 €` in PT, `€1.30` in EN).

## Edit the opening hours

Also in **`js/data.js`**, the `HOURS` array (Monday → Sunday):

```js
{ day: { pt: 'Segunda', en: 'Monday' }, opens: '08:00', closes: '18:00', closed: false },
{ day: { pt: 'Domingo', en: 'Sunday' }, opens: null,    closes: null,    closed: true  },
```

- **TODO:** only the closing time (18:00) is known today. While every `opens` is `null`, the site shows *"Fecha às 18:00 · Horário completo em breve."*
- As soon as you set any `opens`, the site shows a full table and highlights today.
- For Google, also add the hours to the JSON-LD in `index.html` (where the TODO comment is), for example:

```json
"openingHoursSpecification": [
  { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"], "opens": "08:00", "closes": "18:00" }
]
```

## Replace the photos

The placeholder photos are in `assets/photos/` and are marked **TODO · FOTO**:

| File | Section | Suggested shot |
| --- | --- | --- |
| `assets/photos/aroma.jpg` | 01 O Aroma | a cup of coffee, close up |
| `assets/photos/pastel-de-nata.jpg` | 02 O Pastel de Nata | pastéis de nata / homemade items |
| `assets/photos/casa.jpg` | 03 Como em Casa | the interior / counter / atmosphere |

Just **overwrite the files with the same names** (portrait 4:5, about 900×1125 px, JPG, ideally under 200 KB). If you use other names, update the `src` in `index.html`. Alt texts are in `js/i18n.js` (`aroma.alt`, `pastel.alt`, `casa.alt`).

Also replace:
- `assets/og-image.jpg`: the image shown when the link is shared (1200×630).
- `assets/apple-touch-icon.png` / `assets/favicon.svg`: icons, optional.

Tip: compress photos with https://squoosh.app before uploading.

## Edit texts / translations

All texts are in **`js/i18n.js`** (`pt` and `en`). The Portuguese text is also written in `index.html` so search engines see it. If you change a PT text, change it in both places.

## Facts used on the site

Only real information is used: name, address, price range (1–5 €), rating (5.0 ★, 37 Google reviews; 5.0 Tripadvisor), closing time 18:00, parking, and the Facebook and Tripadvisor links. **There are no invented reviews.** The site links to Google Maps and Tripadvisor so visitors can read the real ones. If the rating or review count changes, update it in `index.html` (stats section and hero pill) and in `js/data.js`.

---

## Deploy to GitHub Pages

1. Push this repository to GitHub (files at the repository root).
2. On GitHub: **Settings → Pages**.
3. **Source:** *Deploy from a branch*. **Branch:** `main` (or the branch you use), folder **`/ (root)`**. Save.
4. After about a minute the site is live at `https://<user>.github.io/<repo>/`.

The `.nojekyll` file tells GitHub Pages to serve the files as they are.

**Before going live**, update the absolute URLs in `index.html` if your final address differs from `https://vyrz9pzbkb-ship-it.github.io/Coffee-spot/`: `canonical`, `og:url`, `og:image`, and `url` / `image` in the JSON-LD.

### Custom domain (optional)

In **Settings → Pages → Custom domain**, enter e.g. `www.coffeespotbychefe.pt`, then create a `CNAME` DNS record pointing to `<user>.github.io`. Update the URLs above afterwards.

---

## Technical notes

- **Loader:** the "Tirar o Café" button fills the screen with coffee and steam while the counter goes from 0 to 100%. It waits (at most 6 s) for the 3D scene to be ready, then reveals the site.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, the loader is skipped, smooth scroll and scroll-driven camera are off, and the cup is rendered as a single still frame.
- **Mobile:** lower pixel ratio, no antialiasing, fewer steam particles and beans, and the camera reframes for portrait screens.
- **Fallbacks:** without WebGL, a warm gradient replaces the 3D scene. If the CDN fails, the site still works without animations.
- **Accessibility:** skip link, visible focus states, keyboard-usable fullscreen menu (Esc closes it, focus returns, background is `inert`), `aria-pressed` language buttons, alt texts.
- **Performance:** images are lazy-loaded, three.js is imported only after first paint, and rendering pauses when the 3D stage is hidden or the tab is in the background. In local tests Lighthouse scored 95+ on mobile and 100 on desktop for Performance, Accessibility, Best Practices and SEO.
- **3D tuning:** camera keyframes per section are in `KEYS` at the top of `js/scene.js`.
- **Library versions** (pinned in `index.html`): three 0.160.0, GSAP 3.12.5, Lenis 1.1.13.

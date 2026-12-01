# BUCOSA website: academic examination project (BBCT 1106)

A multi-page website for **BUCOSA (Bugema University Congolese Students Association)**.
Course: BBCT 1106, Web Design & Development.
**This is an exam project. It is NOT the official BUCOSA website.**

Built with pure **HTML, CSS and JavaScript**. No framework, no library, no build step.

---

## 1. What is inside

```
index.html  about.html  leadership.html  events.html  gallery.html  join.html  404.html
css/style.css          all the design (colours, layout, animations)
js/main.js             all the behaviour (theme, language, menu, lightbox, form...)
js/i18n.js             all the texts in English, Français and Kiswahili
js/config.js           YOUR contact details (empty for now)
assets/images/         your photos (see section 2)
```

To test on your computer, double-click `index.html`.
(If something looks odd, run `python -m http.server` in this folder and open http://localhost:8000.)

---

## 2. Adding your images

Put each photo in the right folder, **with exactly these names**:

| Folder | File names |
|---|---|
| `assets/images/` | `logo.jpeg`, `hero.jpg`, `about.jpg` |
| `assets/images/leaders/` | `denis.jpg`, `bernisse.png`, `joel.png`, `james.png` |
| `assets/images/events/` | `culture-gala-1.png`, `culture-gala-2.png`, `culture-gala-3.png`, `independence-day-1.png`, `-2.png`, `-3.png`, `freshers-1.png`, `-2.png`, `-3.png`, `derby-1.png`, `-2.png`, `-3.png` |
| `assets/images/gallery/` | `gallery-01.png`, `gallery-02.png`, `gallery-03.jpg`, `gallery-04.png`, `gallery-05.jpg`, `gallery-06.jpg`, `gallery-07.jpg`, `gallery-08.jpg`, `gallery-09.jpg`, `gallery-10.jpg`, `gallery-11.jpg`, `gallery-12.png` |

- **If a photo is missing**, the website shows a coloured placeholder (a monogram such as "DB" for leaders). Nothing breaks.
- **Wrong extension?** The site automatically also tries `.jpg`, `.jpeg`, `.png` and `.webp`, so `hero.png` still works.
- **Keep photos light** (ideally under 300 KB each, about 1600 px wide for the hero, 800 px for the others). Light photos = fast website. Free tools: squoosh.app or tinypng.com.
- The logo (`logo.jpeg`) is also used as the browser tab icon (favicon).

---

## 3. Adding contact details (`js/config.js`)

Open `js/config.js` and fill in the values **between the quotes**:

```js
window.BUCOSA_CONFIG = {
  email: "name@example.com",
  phone: "+256700000000",
  whatsapp: "256700000000",
  instagram: "https://instagram.com/bucosa_family"
};
```

- While `email`, `phone` and `whatsapp` are empty, the Join & Contact page shows **Instagram and the contact form** only.
- Once filled, they appear automatically on the Join & Contact page.
- If `email` is filled, the contact form opens the visitor's email app with the message ready to send. (A website without a server cannot send emails by itself.)
- Use only real details. Never invent contact information.

---

## 4. Editing texts and translations

All texts are in `js/i18n.js`. Each text has a **key** (for example `"about.h1"`) written three times: in the `en`, `fr` and `sw` blocks. In the HTML, the key is used like this:

```html
<h1 data-i18n="about.h1">A second family, far from home.</h1>
```

- To change a sentence, edit it in the language block(s) you want.
- **Kiswahili:** the `sw` block is the one your Swahili speaker should proofread.
- If you add a new text, add the same key in all three languages.
- A missing translation falls back to English.

---

## 5. Features checklist

- Light / Dark / System theme switcher (saved in the browser, no flash on load)
- English / Français / Kiswahili switcher (saved in the browser)
- Scroll-reveal animations, 3D tilt cards (mouse devices only), moving light background
- Mobile menu, reading progress bar, back-to-top button
- FAQ accordion, gallery lightbox (keyboard: Esc, left and right arrows), contact form with validation
- Skip link, visible keyboard focus, semantic HTML, alt texts
- 404 page, favicon, SEO meta tags and Open Graph tags

**Why it stays fast and light**
- Only `transform` and `opacity` are animated.
- `backdrop-filter` (real frosted glass) is used on only two elements: the top bar and the chip on the home photo. Other "glass" cards use a cheap translucent gradient.
- Photos are lazy-loaded. No fonts are downloaded (system fonts). No libraries.
- Animations stop when the visitor chooses "reduce motion" in their device settings. Tilt and glow are disabled on touch screens.

---

## 6. Publishing on GitHub Pages

1. Sign in to GitHub and click **New repository**. Name it, for example, `bucosa-website`. Choose **Public**.
2. Click **uploading an existing file** and drag **everything inside this folder** (`index.html`, `css`, `js`, `assets`, ...). `index.html` must be at the root of the repository, not inside another folder. Click **Commit changes**.
3. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait one or two minutes. Your site will be at
   `https://YOUR-USERNAME.github.io/bucosa-website/`
5. Each time you change a file, upload it again (or edit it on GitHub) and the site updates.

**Good to know**
- File names are **case-sensitive** on GitHub Pages: `Hero.jpg` is not `hero.jpg`.
- `404.html` is shown automatically by GitHub Pages for unknown addresses.
- For nice link previews (WhatsApp, Facebook), replace `assets/images/hero.jpg` in the `og:image` line of each page with the full address, for example
  `https://YOUR-USERNAME.github.io/bucosa-website/assets/images/hero.jpg`.

---

## 7. Honesty note

The About text is original and uses only the motto and the fact that members are DR Congo students at Bugema University in Uganda. The site contains **no invented founding year, member numbers, awards or statistics**. Leadership names, event names and the Instagram account come from the project brief. Please double-check them before submitting.

© 2026 Joel. All rights reserved.

# Sumanth U | Developer portfolio

The website is plain HTML, CSS and JavaScript. It requires no build step, package installation, API key or third-party font service.

## Preview locally

Open `index.html` directly from the website folder, or run `python -m http.server 8000` inside the folder that contains it and visit http://localhost:8000/. The downloadable ZIP contains the website at its root. The private preview repository keeps the website in `dist/`.

## Deploy on Netlify

1. Extract the ZIP. The publish directory is the folder containing `index.html`, `style.css` and `assets/`. Keep them together.
2. In the existing Netlify project for https://sumanthsportfolio.netlify.app/, enable form detection under Forms before deploying. For manual deployment, upload the extracted website folder. For Git deployment, use the folder containing `index.html` as the publish directory and leave the build command blank.
3. Confirm the form named `contact` appears in Netlify Forms. Send a test through the deployed site, verify that the confirmation page opens and check the submission in the Forms dashboard. Set up form notifications there if you want to receive submissions by email.

On a *.netlify.app domain the contact form uses a native form POST with a honeypot. On other hosts and when opened locally, the form prepares a draft in the visitor’s email app. The visitor must send the email. The visible contact address and copy button are also available. If using a custom domain connected to Netlify, include that hostname in the `hostedForm` check in `script.js`.

## Edit the site

- Update content, project links, inline SVG icons and structured profile data in `index.html`. The images on the project cards are illustrative previews. The portfolio demo links to the existing public deployment and will reflect changes there after you deploy.
- Change the theme tokens at the top of `style.css`. The device preference is used until a visitor chooses a theme. The choice is saved locally by `script.js` and read by `theme.js` before painting either page.
- Replace `assets/resume.pdf` to update every resume link and refresh `assets/cv.webp` to match the new first page. The supplied PDF includes your phone number and email address. The portrait is from your existing public portfolio. Review these details before making a public release.
- For a new domain, change the portfolio URLs in `index.html`, `robots.txt` and `sitemap.xml`. Keep the social preview at `assets/share.jpg`. If renaming the form, keep its name and the hidden form-name field in sync.
- DM Sans and Fraunces Italic are self-hosted as WOFF2 files under the SIL Open Font License. Keep both OFL text files in the assets folder.
- The email lab illustrates browser behavior. The mini validator uses inert template content for its checks and never sends snippets to a server. It does not replace testing in email clients.

## How the interactive features work

- The desktop and mobile rules live in `style.css` and `responsive.css`. Both respect the system reduced-motion preference. Day and night landscapes have separate WebP files at two resolutions.
- `script.js` runs shared navigation, filters, the newsletter, HTML checks and contact actions. Keep it before `showcase.js` in the deferred script order.
- `showcase.js` manages skill panels, Bengaluru time, counters, email samples, preview dialogs and contact character counting. The career entries use native details elements.
- The PrimeBooks preview is an isolated sample reading list. Its data disappears on reload. Live demo opens the existing project. The portfolio preview shows the actual local header and hero at three widths. The frame is read-only so it cannot trigger nested previews.
- The generated sunrise and night scenes are decorative. The portrait, original PDF and project URLs are preserved.

## Checks completed for this version

Chrome layout checks covered 23 viewport widths from 320 to 1920 pixels in both themes. Visual review covered every section on desktop and mobile. Automated axe checks of the default page at 390 and 1366 pixels in each theme reported no violations. These checks are limited to the browser and states tested.

## Release checks

Check desktop and mobile navigation, both color themes, keyboard focus, reduced motion, external profiles, project links, PDF viewing and download, the newsletter controls, the snippet checker, and the live form after each deployment.

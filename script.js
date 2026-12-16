"use strict";

const get = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const themeToggle = get("#theme");
const menu = get("#menu");
const navigation = get("#navlinks");
const header = get(".header");
const sectionLinks = all("#navlinks a");
const sections = sectionLinks.map((link) => get(link.hash));
const progress = get("#progress");

// Color preferences are shared with the confirmation page.
function syncTheme() {
  themeToggle.setAttribute(
    "aria-pressed",
    String(root.dataset.theme === "dark"),
  );
}
syncTheme();
themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {}
  syncTheme();
});

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  menu.setAttribute(
    "aria-expanded",
    String(menu.getAttribute("aria-expanded") !== "true"),
  );
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener("focusin", (event) => {
  if (!navigation.contains(event.target) && !menu.contains(event.target))
    closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
window.matchMedia("(max-width: 68rem)").addEventListener("change", closeMenu);

// One update per frame for both progress and current location.
let queued = false;
let active = -1;
function renderNavigation() {
  if (root.classList.contains("mini")) return;
  queued = false;
  const limit = root.scrollHeight - window.innerHeight;
  const fraction =
    limit > 0 ? Math.max(0, Math.min(1, window.scrollY / limit)) : 0;
  const threshold = header.offsetHeight + 44;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= threshold) current = index;
  });
  if (fraction > 0.998) current = sections.length - 1;
  header.classList.toggle("scrolled", window.scrollY > 60);
  progress.style.transform = "scaleX(" + fraction + ")";
  if (active === current) return;
  active = current;
  sectionLinks.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function queueNavigation() {
  if (!queued) requestAnimationFrame(renderNavigation);
  queued = true;
}
window.addEventListener("scroll", queueNavigation, { passive: true });
window.addEventListener("resize", queueNavigation);
window.addEventListener("pageshow", queueNavigation);
// A backgrounded or embedded document may defer animation frames during a jump.
window.addEventListener("hashchange", renderNavigation);
document.addEventListener("scrollend", renderNavigation);
if ("ResizeObserver" in window)
  new ResizeObserver(queueNavigation).observe(document.body);
renderNavigation();

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }
  });
  all(".reveal").forEach((item) => observer.observe(item));
}

function bindChoice(selector, onChange) {
  const buttons = all(selector);
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      buttons.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === button)),
      );
      onChange(button.dataset);
    }),
  );
}
bindChoice("[data-filter]", ({ filter }) => {
  for (const project of all("[data-category]")) {
    project.hidden = filter !== "all" && project.dataset.category !== filter;
  }
  queueNavigation();
});

// This is a browser demonstration, independent of the site theme.
const email = get("#email");
bindChoice("[data-device]", ({ device }) =>
  email.classList.toggle("mobile", device === "mobile"),
);
get("#emailtheme").addEventListener("click", (event) => {
  event.currentTarget.setAttribute(
    "aria-pressed",
    String(email.classList.toggle("dark")),
  );
});
const slides = [
  ["Make every pixel count.", "Thoughtful design for every inbox."],
  ["Built for every screen.", "Responsive layouts that adapt."],
  ["Details make the difference.", "Quality checks before delivery."],
];
let slide = 0;
function moveSlide(step) {
  slide = (slide + step + slides.length) % slides.length;
  get("#slideTitle").textContent = slides[slide][0];
  get("#slideText").textContent = slides[slide][1];
  get("#slideNum").textContent = slide + 1 + " / " + slides.length;
}
get("#prev").addEventListener("click", () => moveSlide(-1));
get("#next").addEventListener("click", () => moveSlide(1));

// The input stays in inert template content. Only plain-text findings are displayed.
const snippet = get("#snippet");
const results = get("#results");
snippet.addEventListener("input", () => results.replaceChildren());
get("#validate").addEventListener("click", () => {
  const template = document.createElement("template");
  template.innerHTML = snippet.value;
  const findings = [];
  const nodes = template.content.querySelectorAll("table,img,a");
  if (!nodes.length) {
    results.textContent = "Enter HTML with a table, image or link to check.";
    return;
  }
  const counts = { table: 0, img: 0, a: 0 };
  nodes.forEach((node) => {
    const index = ++counts[node.localName];
    if (node.localName === "table") {
      const attrs = ["role", "cellpadding", "cellspacing", "border", "align"];
      for (const attr of attrs) {
        if (!node.getAttribute(attr)?.trim())
          findings.push("Table " + index + " is missing " + attr + ".");
      }
    } else if (node.localName === "img" && !node.hasAttribute("alt")) {
      findings.push("Image " + index + " is missing an alt attribute.");
    } else if (
      node.localName === "a" &&
      !node.getAttribute("href")?.trim().replace(/^#$/, "")
    ) {
      findings.push("Link " + index + " needs a destination.");
    }
  });
  results.textContent = findings.length
    ? findings.length +
      (findings.length === 1 ? " issue found" : " issues found")
    : "No issues found in these checks.";
  if (findings.length) {
    const list = document.createElement("ul");
    for (const finding of findings) {
      const item = document.createElement("li");
      item.textContent = finding;
      list.append(item);
    }
    results.append(list);
  }
});

const address = get(".address a");
const copied = get("#copied");
let resetCopy;
get("#copy").addEventListener("click", async () => {
  clearTimeout(resetCopy);
  try {
    await navigator.clipboard.writeText(address.textContent);
    copied.textContent = "Email address copied.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    selection.removeAllRanges();
    selection.addRange(range);
    copied.textContent = "Email selected. Use your device’s Copy command.";
  }
  resetCopy = setTimeout(() => (copied.textContent = ""), 4500);
});
get("#year").textContent = new Date().getFullYear();

// Netlify receives native POST requests. Other hosts offer an explicit email draft.
const form = get('form[name="contact"]');
const message = get("#message");
const hostedForm = location.hostname.endsWith(".netlify.app");
const statusLine = get("#form-status");
message.addEventListener("input", () => {
  message.setCustomValidity(
    message.value && !message.value.trim() ? "Please enter a message." : "",
  );
});
if (!hostedForm) {
  get("form button span").textContent = "Open email draft";
  statusLine.textContent = "Review and send your message in your email app.";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get("bot-field")) return;
    const subject = data.get("topic") + " from " + data.get("name").trim();
    const body = [
      data.get("message").trim(),
      "",
      data.get("name").trim(),
      data.get("email"),
    ].join("\r\n");
    location.href =
      address.href +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    statusLine.textContent =
      "If your email app didn’t open, email " +
      address.textContent +
      " directly.";
  });
}

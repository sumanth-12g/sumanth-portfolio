"use strict";

// Motion is optional. Core information stays visible without an observer.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const stage = get(".landscape");
  const skills = get(".skill-view");
  let endTransition;
  themeToggle.addEventListener(
    "click",
    () => {
      root.classList.add("theme-change");
      clearTimeout(endTransition);
      endTransition = setTimeout(
        () => root.classList.remove("theme-change"),
        550,
      );
    },
    { capture: true },
  );

  function tilt(surface, target, first, second, amplitude, unit) {
    let frame;
    surface.addEventListener("pointermove", (event) => {
      if (reduced.matches || !pointer.matches || event.pointerType === "touch")
        return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = surface.getBoundingClientRect();
        const dx = (event.clientX - box.left) / box.width - 0.5;
        const dy = (event.clientY - box.top) / box.height - 0.5;
        target.style.setProperty(first, (dx * amplitude).toFixed(2) + unit);
        target.style.setProperty(second, (dy * amplitude).toFixed(2) + unit);
      });
    });
    surface.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      target.style.removeProperty(first);
      target.style.removeProperty(second);
    });
  }
  tilt(get("#home"), stage, "--shift", "--rise", 12, "px");
  tilt(skills, skills, "--rx", "--ry", 19, "deg");

  if ("IntersectionObserver" in window && !reduced.matches) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const target = Number(entry.target.dataset.count);
        const start = performance.now();
        function animate(now) {
          const t = Math.max(0, Math.min(1, (now - start) / 920));
          entry.target.textContent = String(
            Math.round(target * (1 - (1 - t) ** 3)),
          );
          if (t < 1) requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
      }
    });
    all("[data-count]").forEach((el) => observer.observe(el));
  }

  const local = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  function clock() {
    const now = new Date();
    const time = get(".local-time");
    time.dateTime = now.toISOString();
    time.textContent = local.format(now).toUpperCase();
  }
  clock();
  setInterval(clock, 30000);
  bindChoice("[data-skill]", ({ skill }) => {
    skills.dataset.current = skill;
    all("[data-group]").forEach(
      (panel) => (panel.hidden = panel.dataset.group !== skill),
    );
  });

  // Both lab tools retain their state when the visitor switches views.
  bindChoice("[data-tool]", ({ tool }) => {
    all(".workspace > div").forEach(
      (panel) => (panel.hidden = panel.id !== tool),
    );
  });
  const invalid = snippet.value;
  const valid =
    '<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center">\n  <tr><td>\n    <img src="assets/day-sm.webp" alt="Mountain sunrise">\n    <a href="https://sumanthsportfolio.netlify.app/">View portfolio</a>\n  </td></tr>\n</table>';
  const sample = get("#sample");
  sample.addEventListener("click", () => {
    const loadValid = snippet.value !== valid;
    snippet.value = loadValid ? valid : invalid;
    sample.textContent = loadValid
      ? "Load original sample"
      : "Load valid sample";
    get("#validate").click();
  });
  snippet.addEventListener(
    "input",
    () => (sample.textContent = "Load valid sample"),
  );
  const length = get("#length");
  const measure = () =>
    (length.textContent = message.value.length + " / " + message.maxLength);
  message.addEventListener("input", measure);
  window.addEventListener("pageshow", measure);
})();

// A small, isolated reading list. No login, external requests or persistent data.
(() => {
  const form = get("#add-book");
  const shelf = get("#shelf");
  const field = get("#book");
  const initial = [
    "The Time Machine",
    "Pride and Prejudice",
    "The Jungle Book",
  ];
  function update() {
    const read = shelf.querySelectorAll("input:checked").length;
    get("#total").textContent = read + " of " + shelf.children.length + " read";
  }
  function add(title, read = false) {
    const row = document.createElement("li");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = read;
    const label = document.createElement("label");
    const text = document.createElement("span");
    text.textContent = title;
    label.append(check, text);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + title);
    remove.addEventListener("click", () => {
      const neighbor = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      (neighbor?.querySelector("button") || field).focus();
      update();
    });
    row.append(label, remove);
    shelf.append(row);
    update();
  }
  function reset() {
    shelf.replaceChildren();
    initial.forEach((title, i) => add(title, i === 1));
    form.reset();
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    add(field.value.trim());
    form.reset();
    field.focus();
  });
  shelf.addEventListener("change", update);
  get("#reset").addEventListener("click", reset);
  reset();
})();

// Size the real home section inside a read-only viewport. The iframe exists only while open.
(() => {
  const dialog = get("#project-modal");
  const holder = get(".frame-holder");
  const frames = all("[data-frame]");
  let frame;
  function fit() {
    if (!frame) return;
    const width = Number(
      frames.find((item) => item.getAttribute("aria-pressed") === "true")
        .dataset.frame,
    );
    const height = width === 390 ? 844 : 820;
    const zoom = Math.min(
      holder.clientWidth / width,
      (window.innerHeight * 0.52) / height,
      1,
    );
    frame.width = width;
    frame.height = height;
    holder.style.height = Math.ceil(height * zoom) + 2 + "px";
    frame.style.left = (holder.clientWidth - width * zoom) / 2 + "px";
    frame.style.transform = "scale(" + zoom + ")";
  }
  bindChoice("[data-frame]", fit);
  window.addEventListener("resize", fit);
  all("[data-open]").forEach((button) =>
    button.addEventListener("click", () => {
      const kind = button.dataset.open;
      const books = kind === "web";
      dialog.dataset.kind = kind;
      get("#books-demo").hidden = !books;
      get("#folio-demo").hidden = books;
      get("#dialog-title").textContent = books
        ? "PrimeBooks reading list"
        : "Responsive preview";
      get("#go-live").href = button.closest(".project").querySelector("a").href;
      dialog.showModal();
      dialog.scrollTop = 0;
      if (books) return;
      frame = document.createElement("iframe");
      frame.title = "Portfolio header and hero layout";
      frame.tabIndex = -1;
      frame.inert = true;
      frame.setAttribute("scrolling", "no");
      frame.src = "index.html?view=hero&theme=" + root.dataset.theme;
      holder.replaceChildren(frame);
      frames[matchMedia("(max-width: 47.5rem)").matches ? 2 : 0].click();
    }),
  );
  get("#dismiss").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const b = dialog.getBoundingClientRect();
    if (event.target !== dialog) return;
    if (
      event.clientX < b.left ||
      event.clientX > b.right ||
      event.clientY < b.top ||
      event.clientY > b.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    // A new preview can open before a queued close event is delivered.
    if (dialog.open) return;
    holder.replaceChildren();
    frame = null;
  });
})();

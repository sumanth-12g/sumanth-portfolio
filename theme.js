// Apply the saved preference before the first paint, including on the thank-you page.
(() => {
  let theme;
  try {
    theme = localStorage.getItem("theme");
  } catch {}
  if (theme !== "dark" && theme !== "light") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  document.documentElement.dataset.theme = theme;
})();
if (
  window.self !== window.top &&
  new URLSearchParams(location.search).get("view") === "hero"
) {
  const preview = new URLSearchParams(location.search);
  document.documentElement.classList.add("mini");
  document.documentElement.dataset.theme =
    preview.get("theme") === "dark" ? "dark" : "light";
}

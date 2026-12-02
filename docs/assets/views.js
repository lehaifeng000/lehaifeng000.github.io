import { blogUrl, blogFetch } from "./blog-api.js";

(() => {
  const endpoint = blogUrl("/api/blog-views");
  const counter = document.querySelector("[data-view-page]");
  if (!endpoint || !counter) return;

  const page = counter.dataset.viewPage;
  const total = counter.querySelector("[data-view-total]");
  const format = new Intl.NumberFormat(document.documentElement.lang);
  const displayed = new WeakMap();
  const articleCounters = new Map();
  const initialCountNote = "阅读量包含设定的初始值和之后去重的访问";

  for (const entry of document.querySelectorAll("#posts .post-entry")) {
    const link = entry.querySelector("h3 a[href]");
    const meta = entry.querySelector(".post-meta");
    if (!link || !meta) continue;
    const url = new URL(link.href);
    const article = /^\/(posts\/[a-z0-9][a-z0-9-]{0,63})(?:\/index\.html|\/)$/.exec(url.pathname);
    if (!article || url.origin !== location.origin) continue;

    const badge = document.createElement("span");
    badge.className = "view-count";
    badge.hidden = true;
    badge.title = initialCountNote;
    const number = document.createElement("span");
    badge.append("阅读量 ", number);
    meta.append(badge);
    articleCounters.set(article[1], { badge, number });
  }
  if (page.startsWith("posts/")) counter.title = initialCountNote;

  function display(badge, number, value) {
    if (!Number.isSafeInteger(value) || value < (displayed.get(badge) ?? 0)) return;
    displayed.set(badge, value);
    number.textContent = format.format(value);
    badge.hidden = false;
  }

  async function updateArticleCounters() {
    if (!articleCounters.size) return;
    const url = new URL(endpoint);
    url.searchParams.set("scope", "articles");
    try {
      const response = await blogFetch(url);
      if (!response.ok) return;
      const { totals } = await response.json();
      if (!totals || typeof totals !== "object" || Array.isArray(totals)) return;
      for (const [article, { badge, number }] of articleCounters) {
        display(badge, number, totals[article] ?? 0);
      }
    } catch {
      // Keep any displayed count when refreshing the list fails.
    }
  }

  async function browserId() {
    const key = "blog-views:v1:" + page;
    const idForPage = () => {
      const saved = localStorage.getItem(key);
      if (saved) return saved;
      const id = crypto.randomUUID();
      localStorage.setItem(key, id);
      return id;
    };

    try {
      // Keep two tabs on a new page from assigning different IDs.
      return await (navigator.locks ? navigator.locks.request(key, idForPage) : idForPage());
    } catch {
      return null;
    }
  }

  async function update() {
    const url = new URL(endpoint, location.origin);
    const options = {};
    try {
      const visitor = await browserId();
      if (visitor) {
        options.method = "POST";
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify({ page, visitor });
      } else {
        // Without a durable browser ID, display the count without inflating it.
        url.searchParams.set("page", page);
      }

      const response = await blogFetch(url, options);
      if (!response.ok) return;
      const result = await response.json();
      display(counter, total, result.total);
    } catch {
      // A network failure leaves the article and any displayed total intact.
    }
  }

  function refresh() {
    update();
    updateArticleCounters();
  }

  function onOpen() {
    if (document.prerendering) {
      document.addEventListener("prerenderingchange", refresh, { once: true });
    } else {
      refresh();
    }
  }

  if (document.readyState === "complete") onOpen();
  else window.addEventListener("pageshow", onOpen, { once: true });

  // A back/forward cache restore does not run this script again.
  window.addEventListener("pageshow", event => {
    if (event.persisted) onOpen();
  });
})();

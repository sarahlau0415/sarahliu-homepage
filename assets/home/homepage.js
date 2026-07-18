(function () {
  const content = window.SARAH_HOMEPAGE || { articles: [] };
  const articleList = document.querySelector("#article-list");
  const dialog = document.querySelector("#article-dialog");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogMeta = document.querySelector("#dialog-meta");
  const dialogBody = document.querySelector("#dialog-body");
  const closeButton = document.querySelector(".dialog-close");

  function renderArticles() {
    if (!articleList) return;

    if (!content.articles.length) {
      articleList.innerHTML = '<div class="article-empty"><p>新的文章正在整理中。</p><a href="#product-index">先看看正在做的产品 ↗</a></div>';
      return;
    }

    articleList.innerHTML = content.articles.map((article) => `
      <button class="article-row reveal" type="button" data-article="${article.slug}" aria-haspopup="dialog">
        <span class="article-meta">${article.category}<br>${article.readTime}</span>
        <span class="article-summary">
          <strong>${article.title}</strong>
          <span>${article.excerpt}</span>
        </span>
        <span class="article-arrow" aria-hidden="true">↗</span>
      </button>
    `).join("");
  }

  function openArticle(slug) {
    const article = content.articles.find((item) => item.slug === slug);
    if (!article || !dialog) return;

    dialogMeta.textContent = `${article.category} / ${article.readTime}`;
    dialogTitle.textContent = article.title;
    dialogBody.innerHTML = article.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("");
    dialog.showModal();
    document.body.classList.add("dialog-open");
  }

  renderArticles();

  articleList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-article]");
    if (button) openArticle(button.dataset.article);
  });

  closeButton?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener("close", () => document.body.classList.remove("dialog-open"));

  document.querySelectorAll(".mobile-nav a").forEach((link) => {
    link.addEventListener("click", () => link.closest("details")?.removeAttribute("open"));
  });

  const navLinks = document.querySelectorAll('.site-header a[href^="#"]');
  const navTargets = [
    ["product-index", "#product-index"],
    ["products", "#product-index"],
    ["thinking", "#thinking"],
    ["about", "#about"],
    ["contact", "#contact"]
  ];

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      const active = entries.find((entry) => entry.isIntersecting);
      if (!active) return;
      const targetHref = navTargets.find(([id]) => id === active.target.id)?.[1];
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === targetHref) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-28% 0px -62%", threshold: 0 });

    navTargets.forEach(([id]) => {
      const section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  const email = content.contactEmail;
  if (email) {
    document.querySelectorAll("[data-contact-link]").forEach((link) => {
      link.href = `mailto:${email}?subject=${encodeURIComponent("Hi Sarah, 想和你聊聊")}`;
    });
    document.querySelectorAll("[data-contact-address]").forEach((node) => {
      node.textContent = email;
    });
  }

  document.querySelector("#year").textContent = new Date().getFullYear();

  const revealTargets = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((target) => observer.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
  }
})();

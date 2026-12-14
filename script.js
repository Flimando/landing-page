const menu = document.querySelector("#menu");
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
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});

const products = [...document.querySelectorAll("[data-product]")];
const search = document.querySelector("#search");
if (search) {
  search.hidden = false;
  const filter = () => {
    const normalize = (value) => value.toLowerCase().replace(/[-\s]/g, "");
    const query = normalize(search.querySelector("input").value);
    let matches = 0;
    for (const product of products) {
      product.hidden = !normalize(product.dataset.product).includes(query);
      if (!product.hidden) matches++;
    }
    document.querySelector("#count").textContent = query
      ? matches
        ? matches + " von " + products.length + " Angeboten"
        : "Kein Treffer. Probiere einen kürzeren Namen oder frag uns direkt."
      : "";
  };
  search.addEventListener("input", filter);
  window.addEventListener("pageshow", filter);
}

function openProduct(hash) {
  const product = products.find((item) => "#" + item.id === hash);
  if (!product) return;
  product.open = true;
  product.querySelector("summary").focus({ preventScroll: true });
  product.scrollIntoView({ block: "start" });
}
document.querySelectorAll('.quick a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => openProduct(link.hash));
});
window.addEventListener("hashchange", () => openProduct(location.hash));
openProduct(location.hash);

// Preserve product links from the former dashboard.
const slug = new URLSearchParams(location.search).get("product");
const names = {
  minecraft: "Minecraft",
  satisfactory: "Satisfactory",
  teamspeak: "TeamSpeak",
  "rust-autowipe": "Rust",
  "counter-strike-2": "Counter-Strike 2",
  "gta-server": "GTA 5 RP",
  "asseto-corsa": "Assetto Corsa",
  palworld: "Palworld",
  redm: "RedM",
  "sons-of-the-forest": "Sons of the Forest",
  "the-forest": "The Forest",
  coding: "Coding",
};
const form = document.querySelector("form");
if (Object.hasOwn(names, slug)) {
  if (location.pathname.match(/\/dashboard(?:\.html)?$/))
    location.replace("produkte.html#" + slug);
  if (form) {
    document.querySelector(".contact h1").textContent =
      names[slug] + " anfragen";
    form.querySelector("button").textContent = "Anfrage senden";
    form.elements.message.defaultValue =
      "Hallo Flimando,\n\nich interessiere mich für " +
      names[slug] +
      "-Hosting. Bitte schickt mir ein Angebot.\n\nWeitere Angaben zum Projekt:\n";
  }
}

if (form)
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector("[role=status]");
    const submit = form.querySelector("button");
    submit.disabled = true;
    status.textContent = "Wird gesendet …";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const result = await response.json();
      if (!response.ok || !result.sent) throw new Error();
      status.textContent = "Vielen Dank. Deine Nachricht wurde versendet.";
      form.reset();
    } catch {
      status.textContent =
        "Versand nicht bestätigt. Deine Eingaben bleiben erhalten. Du erreichst uns auch unter support@flimando.com.";
    } finally {
      submit.disabled = false;
    }
  });

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const drawing = document.querySelector("#rack");
if (drawing) {
  motion.addEventListener("change", () => {
    if (motion.matches)
      drawing.querySelectorAll(".pulse").forEach((line) => {
        line.getAnimations().forEach((animation) => animation.cancel());
      });
  });
  const picker = document.querySelector("#picker");
  const game = document.querySelector("#game");
  const price = document.querySelector("#price");
  const request = document.querySelector("#request");
  const features = document.querySelector("#features");
  const shortcuts = [...document.querySelectorAll('.quick a[href^="#"]')];
  for (const [id, name] of Object.entries(names)) {
    game.add(new Option(name, id));
  }

  function selectGame(id, animate = false) {
    game.value = id;
    const product = products.find((item) => item.id === id);
    price.textContent =
      product?.querySelector("small").textContent ?? "Auf Anfrage";
    request.href = "kontakt.html?product=" + id;
    request.setAttribute("aria-label", "Server anfragen für " + names[id]);
    features.href = (product ? "" : "produkte.html") + "#" + id;
    for (const link of shortcuts) {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    if (!animate || motion.matches) return;
    // A single packet travels from the controller through both patch cables.
    drawing.querySelectorAll(".pulse").forEach((line, i) => {
      line.getAnimations().forEach((animation) => animation.cancel());
      line.animate(
        [
          { strokeDashoffset: i ? 32 : -1000 },
          { strokeDashoffset: i ? -1000 : 32 },
        ],
        { duration: i ? 360 : 460, delay: i ? 460 : 0, easing: "linear" },
      );
    });
  }
  const fromHash = () =>
    products.find((product) => "#" + product.id === location.hash)?.id;
  selectGame(fromHash() || game.value);
  picker.hidden = false;
  document.querySelector("#fallback").hidden = true;
  game.addEventListener("change", () => selectGame(game.value, true));
  window.addEventListener("pageshow", () => selectGame(game.value));
  window.addEventListener("hashchange", () => {
    const id = fromHash();
    if (id) selectGame(id);
  });
  shortcuts.forEach((link) =>
    link.addEventListener("click", () => selectGame(link.hash.slice(1), true)),
  );
  features.addEventListener("click", () => {
    if (features.pathname === location.pathname) openProduct(features.hash);
  });

  const steps = document.querySelector(".steps");
  const stations = [...steps.children];
  const update = () => {
    const box = steps.getBoundingClientRect();
    const progress = Math.max(
      0,
      Math.min(1, (innerHeight * 0.54 - box.top) / box.height),
    );
    steps.style.setProperty("--progress", progress * 100 + "%");
    stations.forEach((item) =>
      item.classList.toggle(
        "active",
        motion.matches ||
          item.getBoundingClientRect().top <= innerHeight * 0.54,
      ),
    );
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  motion.addEventListener("change", update);
  update();
}

// Bridge the responsive gap between the last network port and the first step.
if (drawing) {
  const route = document.querySelector("#route");
  const resizeRoute = () => {
    if (!route.getClientRects().length) return;
    const origin = route.parentElement.getBoundingClientRect();
    const svg = drawing.parentElement.getBoundingClientRect();
    const end = document.querySelector(".steps").getBoundingClientRect();
    const x = svg.left + (svg.width * 20) / 620 - origin.left;
    const y = svg.bottom - origin.top;
    const w = end.left - origin.left + 1.5 - x;
    const h = end.top - origin.top - y;
    const mobile = matchMedia("(max-width:760px)").matches;
    const turn = h - innerWidth * 0.045;
    // On narrow screens pass outside the shortcuts, then underneath the heading.
    const inset = mobile
      ? svg.left + (svg.width * 20) / 620 - innerWidth * 0.025
      : 0;
    Object.assign(route.style, {
      left: x - inset - 4 + "px",
      top: y - 1 + "px",
      width: w + inset + 8 + "px",
      height: h + 4 + "px",
    });
    route
      .querySelector("path")
      .setAttribute(
        "d",
        mobile
          ? `M${inset + 4} 0 H4 V${turn} H${inset + w + 4} V${h}`
          : `M4 0 V${turn - 12} q0 12 12 12 H${w - 8} q12 0 12 12 V${h}`,
      );
  };
  const observer = new ResizeObserver(resizeRoute);
  observer.observe(document.querySelector(".sheet"));
  observer.observe(document.querySelector(".art"));
  observer.observe(document.querySelector(".track"));
}

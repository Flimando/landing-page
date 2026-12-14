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
      ? matches + " von " + products.length + " Angeboten"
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
  if (form && !form.elements.message.value) {
    form.elements.message.value =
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
  const hero = drawing.closest(".hero");
  hero.addEventListener("pointermove", (event) => {
    if (motion.matches || event.pointerType !== "mouse") return;
    const box = hero.getBoundingClientRect();
    drawing.style.setProperty(
      "--x",
      (0.5 - (event.clientY - box.top) / box.height) * 7 + "deg",
    );
    drawing.style.setProperty(
      "--y",
      ((event.clientX - box.left) / box.width - 0.5) * 10 + "deg",
    );
  });
  const reset = () => drawing.removeAttribute("style");
  hero.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);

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
    const turn = h - innerWidth * 0.045;
    Object.assign(route.style, {
      left: x - 4 + "px",
      top: y - 1 + "px",
      width: w + 8 + "px",
      height: h + 4 + "px",
    });
    route
      .querySelector("path")
      .setAttribute(
        "d",
        `M4 0 V${turn - 12} q0 12 12 12 H${w - 8} q12 0 12 12 V${h}`,
      );
  };
  const observer = new ResizeObserver(resizeRoute);
  observer.observe(document.querySelector(".sheet"));
  observer.observe(document.querySelector(".art"));
}

// Monthly rates in cents. Customer links carry resources, never a trusted total.
const pricing = (() => {
  const resources = [
    {
      key: "cores",
      label: "vCores",
      unit: "vCore",
      cents: 200,
      max: 128,
      step: 1,
    },
    {
      key: "ram",
      label: "RAM in GB",
      unit: "GB RAM",
      cents: 90,
      max: 1024,
      step: 1,
    },
    {
      key: "ssd",
      label: "SSD in GB",
      unit: "GB SSD",
      cents: 10,
      max: 10000,
      step: 10,
    },
  ];
  const priorityFee = 500;
  const packages = {
    Starter: { cores: 2, ram: 4, ssd: 20 },
    Standard: { cores: 4, ram: 8, ssd: 50 },
    Premium: { cores: 8, ram: 16, ssd: 100 },
  };
  const presets = {
    minecraft: packages.Standard,
    satisfactory: packages.Standard,
    teamspeak: packages.Starter,
    coding: packages.Starter,
    "gta-server": { ...packages.Standard, ssd: 40 },
    // No game-specific preset in the former catalog.
    "asseto-corsa": packages.Standard,
    "the-forest": packages.Standard,
  };
  const defaultGame = { ...packages.Standard, ssd: 20 };
  const initial = (id) => ({
    ...(presets[id] ?? defaultGame),
    priority: false,
  });
  const valid = (config) =>
    resources.every(
      ({ key, max, step }) =>
        Number.isInteger(config[key]) &&
        config[key] >= step &&
        config[key] <= max &&
        config[key] % step === 0,
    );
  const total = (config) =>
    resources.reduce(
      (sum, r) => sum + config[r.key] * r.cents,
      config.priority ? priorityFee : 0,
    );
  const currency = new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  });
  const euro = (cents) => currency.format(cents / 100);
  const monthly = (config) => euro(total(config)) + " / Monat";
  const specs = (c) =>
    [
      c.cores + (c.cores === 1 ? " vCore" : " vCores"),
      c.ram + " GB RAM",
      c.ssd + " GB SSD",
      ...(c.priority ? ["Prioritäts-Support"] : []),
    ].join(", ");
  function read(id, params) {
    const config = { priority: params.get("priority") === "1" };
    for (const { key } of resources) config[key] = Number(params.get(key));
    return valid(config) ? config : initial(id);
  }
  function link(id, c, path = "kontakt.html") {
    return (
      path +
      "?" +
      new URLSearchParams({
        product: id,
        cores: c.cores,
        ram: c.ram,
        ssd: c.ssd,
        priority: c.priority ? 1 : 0,
      })
    );
  }
  return {
    resources,
    priorityFee,
    packages,
    initial,
    valid,
    total,
    euro,
    monthly,
    specs,
    read,
    link,
  };
})();

function createCalculator(names, onApply) {
  const dialog = document.createElement("dialog");
  dialog.className = "calculator";
  dialog.setAttribute("aria-labelledby", "calc-title");
  const { resources, packages, euro } = pricing;
  dialog.innerHTML = `
    <form method="dialog">
      <div class="calc-head"><h2 id="calc-title"></h2>
      <button type="button" class="close" aria-label="Schließen" autofocus>×</button></div>
      <p>Wähle ein Paket oder passe die Werte an. Panel und 1 TB Traffic sind inklusive.</p>
      <div class="packages">${Object.entries(packages)
        .map(
          ([name, c]) =>
            `<button type="button" data-plan="${name}" title="${pricing.specs(c)}">${name}<span>${euro(pricing.total(c))}</span></button>`,
        )
        .join("")}</div>
      ${resources
        .map(
          (
            r,
          ) => `<label class="resource"><span>${r.label}<small>${euro(r.cents)} je ${r.unit}</small></span>
        <input required type="number" inputmode="numeric" name="${r.key}" min="${r.step}" step="${r.step}" max="${r.max}">
        <span data-cost="${r.key}"></span></label>`,
        )
        .join("")}
      <label class="priority"><input type="checkbox" name="priority">Prioritäts-Support <span>+ ${euro(pricing.priorityFee)}</span></label>
      <div class="calc-total"><span>Pro Monat</span><output aria-live="polite"></output></div>
      <div class="actions"><button class="btn">Auswahl übernehmen</button><button type="button" class="reset textlink">Zurücksetzen</button></div>
    </form>`;
  document.body.append(dialog);
  const editor = dialog.querySelector("form");
  const plans = [...editor.querySelectorAll("[data-plan]")];
  const fields = editor.elements;
  let id;
  function refresh() {
    const config = { priority: fields.priority.checked };
    for (const { key, cents } of resources) {
      config[key] = fields[key].valueAsNumber;
      editor.querySelector('[data-cost="' + key + '"]').textContent = fields[
        key
      ].validity.valid
        ? euro(config[key] * cents)
        : "–";
    }
    for (const plan of plans) {
      const match = resources.every(
        (r) => packages[plan.dataset.plan][r.key] === config[r.key],
      );
      plan.setAttribute("aria-pressed", String(match));
    }
    editor.querySelector("output").textContent = pricing.valid(config)
      ? euro(pricing.total(config))
      : "Werte prüfen";
    return config;
  }
  function populate(config) {
    for (const { key } of resources) fields[key].value = config[key];
    fields.priority.checked = config.priority;
    refresh();
  }
  plans.forEach((plan) =>
    plan.addEventListener("click", () =>
      populate({
        ...packages[plan.dataset.plan],
        priority: fields.priority.checked,
      }),
    ),
  );
  editor.addEventListener("input", refresh);
  editor
    .querySelector(".reset")
    .addEventListener("click", () => populate(pricing.initial(id)));
  editor
    .querySelector(".close")
    .addEventListener("click", () => dialog.close());
  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    const config = refresh();
    if (!pricing.valid(config)) return;
    dialog.close();
    onApply(id, config);
  });
  return (product, config) => {
    id = product;
    dialog.querySelector("h2").textContent = names[id] + " konfigurieren";
    populate(config);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
}

if (typeof module !== "undefined") module.exports = pricing;

const STATUSES = ["Idea", "Drafting", "Scheduled", "Published"];
const STORAGE_KEY = "rf2-content-factory-items";

const state = {
  items: loadItems(),
};

const form = document.getElementById("item-form");
const columnsRoot = document.getElementById("status-columns");
const cardTemplate = document.getElementById("card-template");

document.getElementById("clear-btn").addEventListener("click", clearItems);
document.getElementById("seed-btn").addEventListener("click", loadSeedData);
document.getElementById("export-btn").addEventListener("click", exportJson);
form.addEventListener("submit", addItem);

render();

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
}

function addItem(event) {
  event.preventDefault();
  const data = new FormData(form);

  const item = {
    id: crypto.randomUUID(),
    title: data.get("title")?.toString().trim() ?? "",
    type: data.get("type")?.toString() ?? "",
    platform: data.get("platform")?.toString() ?? "",
    priority: data.get("priority")?.toString() ?? "Medium",
    publishDate: data.get("publishDate")?.toString() ?? "",
    notes: data.get("notes")?.toString().trim() ?? "",
    status: "Idea",
  };

  if (!item.title || !item.publishDate) {
    return;
  }

  state.items.unshift(item);
  saveItems();
  form.reset();
  render();
}

function clearItems() {
  if (!confirm("Clear all content factory items?")) {
    return;
  }

  state.items = [];
  saveItems();
  render();
}

function loadSeedData() {
  const today = new Date();
  const iso = (offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  state.items = [
    {
      id: crypto.randomUUID(),
      title: "Week 1 Waiver Wire Must-Adds",
      type: "Waiver Wire",
      platform: "YouTube",
      priority: "High",
      publishDate: iso(1),
      notes: "Open with injury reactions and 3 budget ranges.",
      status: "Drafting",
    },
    {
      id: crypto.randomUUID(),
      title: "Sunday Morning Start/Sit Thread",
      type: "Start/Sit",
      platform: "Twitter/X",
      priority: "High",
      publishDate: iso(3),
      notes: "Attach weather + Vegas line context.",
      status: "Scheduled",
    },
    {
      id: crypto.randomUUID(),
      title: "RB Usage Trends by Snap Share",
      type: "Rankings",
      platform: "Newsletter",
      priority: "Medium",
      publishDate: iso(2),
      notes: "Highlight backfields with role changes.",
      status: "Idea",
    },
  ];

  saveItems();
  render();
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state.items, null, 2)], { type: "application/json" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = "rf2-content-factory-export.json";
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

function updateStatus(id, status) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;

  item.status = status;
  saveItems();
  render();
}

function deleteItem(id) {
  state.items = state.items.filter((entry) => entry.id !== id);
  saveItems();
  render();
}

function render() {
  columnsRoot.innerHTML = "";

  for (const status of STATUSES) {
    const column = document.createElement("section");
    column.className = "column";
    column.innerHTML = `<h3>${status}</h3>`;

    const filtered = state.items.filter((item) => item.status === status);

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "meta";
      empty.textContent = "No items yet.";
      column.appendChild(empty);
    }

    filtered.forEach((item) => {
      const card = cardTemplate.content.firstElementChild.cloneNode(true);
      card.querySelector(".card-title").textContent = item.title;
      const priority = card.querySelector(".priority");
      priority.textContent = item.priority;
      priority.dataset.priority = item.priority;
      card.querySelector(".meta").textContent = `${item.type} • ${item.platform} • ${item.publishDate}`;
      card.querySelector(".notes").textContent = item.notes || "No notes";

      const statusSelect = card.querySelector(".status-select");
      statusSelect.value = item.status;
      statusSelect.addEventListener("change", (event) => updateStatus(item.id, event.target.value));

      card.querySelector(".delete-btn").addEventListener("click", () => deleteItem(item.id));

      column.appendChild(card);
    });

    columnsRoot.appendChild(column);
  }
}

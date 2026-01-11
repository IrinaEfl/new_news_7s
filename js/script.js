/* ========= CONFIG ========= */
const API_KEY = "9d54ac28-9336-4c22-bffe-6c2e2504abff";
const BASE = "https://content.guardianapis.com/search";
const CORS = "https://api.allorigins.win/raw?url=";

/* ========= STATE ========= */
let page = 1;
let totalPages = 1;
let query = "";
let section = "";

/* ========= ELEMENTS ========= */
const news = document.getElementById("news");
const hero = document.getElementById("hero");
const pageInfo = document.getElementById("pageInfo");

const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const fromDate = document.getElementById("fromDate");
const toDate = document.getElementById("toDate");

/* ========= MODAL ========= */
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalLink = document.getElementById("modalLink");
const closeModal = document.getElementById("closeModal");

/* ========= UTILS ========= */
function debounce(fn, delay = 500) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

function showSkeletons(count = 8) {
  news.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const s = document.createElement("div");
    s.className = "skeleton";
    news.appendChild(s);
  }
}

/* ========= API ========= */
async function fetchNews() {
  showSkeletons();

  let url =
    `${BASE}?api-key=${API_KEY}` +
    `&page=${page}` +
    `&page-size=10` +
    `&order-by=newest` +
    `&show-fields=thumbnail,trailText` +
    `&q=${encodeURIComponent(query)}`;

  if (section) url += `&section=${section}`;
  if (fromDate.value) url += `&from-date=${fromDate.value}`;
  if (toDate.value) url += `&to-date=${toDate.value}`;

  const cacheKey = url;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) return JSON.parse(cached);

  try {
    const res = await fetch(CORS + encodeURIComponent(url));
    if (!res.ok) throw new Error("Ошибка сети");
    const data = await res.json();
    sessionStorage.setItem(cacheKey, JSON.stringify(data));
    return data;
  } catch (err) {
    console.error("Ошибка загрузки новостей:", err);
    news.innerHTML =
      "<p style='grid-column:1/-1;text-align:center;color:#888'>Не удалось загрузить новости</p>";
    hero.innerHTML = "";
    hero.style.backgroundImage = "";
    return null;
  }
}

/* ========= RENDER ========= */
async function loadNews() {
  const data = await fetchNews();
  if (!data) return;

  const results = data.response.results;
  totalPages = data.response.pages;

  document.getElementById("prev").disabled = page === 1;
  document.getElementById("next").disabled = page >= totalPages;
  pageInfo.textContent = `${page} / ${totalPages}`;

  news.innerHTML = "";

  if (!results.length) {
    news.innerHTML =
      "<p style='grid-column:1/-1;text-align:center;color:#888'>Ничего не найдено</p>";
    hero.innerHTML = "";
    hero.style.backgroundImage = "";
    return;
  }

  if (page === 1) setHero(results[0]);

  results.forEach(article => createCard(article));
}

/* ========= HERO ========= */
function setHero(article) {
  hero.style.backgroundImage = `url(${article.fields?.thumbnail || ""})`;
  hero.innerHTML = "";

  const content = document.createElement("div");
  content.className = "hero-content";

  const h1 = document.createElement("h1");
  h1.textContent = article.webTitle;

  const btn = document.createElement("button");
  btn.textContent = "Смотреть";
  btn.setAttribute("aria-label", `Открыть новость: ${article.webTitle}`);
  btn.onclick = () => openModal(article);

  content.append(h1, btn);
  hero.appendChild(content);
}

/* ========= CARDS ========= */
function createCard(article) {
  const el = document.createElement("div");
  el.className = "card";
  el.innerHTML = `
    <img src="${article.fields?.thumbnail || "https://via.placeholder.com/300x450"}"
         alt="${article.webTitle}" loading="lazy">
    <div class="card-content">
      <h3>${article.webTitle}</h3>
    </div>
  `;
  el.onclick = () => openModal(article);
  news.appendChild(el);
}

/* ========= MODAL ========= */
function openModal(a) {
  modal.style.display = "flex";
  modalImg.src = a.fields?.thumbnail || "";
  modalImg.alt = a.webTitle;
  modalTitle.textContent = a.webTitle;
  modalText.innerHTML = a.fields?.trailText || "<i>Описание недоступно</i>";
  modalLink.href = a.webUrl;
  modalLink.setAttribute("aria-label", `Перейти на Guardian: ${a.webTitle}`);
}

closeModal.onclick = () => (modal.style.display = "none");
modal.onclick = e => {
  if (e.target === modal) modal.style.display = "none";
};

/* ========= EVENTS ========= */
searchInput.addEventListener(
  "input",
  debounce(e => {
    query = e.target.value;
    page = 1;
    loadNews();
  })
);

categorySelect.onchange = e => {
  section = e.target.value;
  page = 1;
  loadNews();
};

fromDate.onchange = () => {
  page = 1;
  loadNews();
};
toDate.onchange = () => {
  page = 1;
  loadNews();
};

document.getElementById("next").onclick = () => {
  page++;
  loadNews();
};
document.getElementById("prev").onclick = () => {
  page--;
  loadNews();
};

/* ========= THEME ========= */
const toggle = document.getElementById("themeToggle");
const root = document.documentElement;

if (localStorage.getItem("theme") === "light") {
  root.classList.add("light");
  toggle.textContent = "🌙";
}

toggle.onclick = () => {
  root.classList.toggle("light");
  const light = root.classList.contains("light");
  toggle.textContent = light ? "🌙" : "☀️";
  localStorage.setItem("theme", light ? "light" : "dark");
};

/* ========= INIT ========= */
loadNews();

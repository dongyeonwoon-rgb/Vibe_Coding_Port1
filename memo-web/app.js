const STORAGE_KEY = "memo-web-memos";

const form = document.getElementById("memo-form");
const titleInput = document.getElementById("memo-title");
const contentInput = document.getElementById("memo-content");
const btnCancel = document.getElementById("btn-cancel");
const memoList = document.getElementById("memo-list");
const memosCount = document.getElementById("memos-count");
const emptyState = document.getElementById("empty-state");
const filterTabs = document.querySelectorAll(".filter-tabs .tab");

let memos = loadMemos();
let editingId = null;
let currentFilter = "all";

function loadMemos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveMemos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
  render();
}

function addMemo(title, content, pinned = false) {
  const memo = {
    id: crypto.randomUUID(),
    title: (title || "").trim(),
    content: (content || "").trim(),
    pinned: !!pinned,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memos.unshift(memo);
  saveMemos();
  return memo;
}

function updateMemo(id, updates) {
  const memo = memos.find((m) => m.id === id);
  if (!memo) return;
  Object.assign(memo, updates, { updatedAt: new Date().toISOString() });
  saveMemos();
}

function deleteMemo(id) {
  memos = memos.filter((m) => m.id !== id);
  if (editingId === id) {
    editingId = null;
    form.reset();
    btnCancel.hidden = true;
  }
  saveMemos();
}

function togglePin(id) {
  const memo = memos.find((m) => m.id === id);
  if (!memo) return;
  memo.pinned = !memo.pinned;
  memo.updatedAt = new Date().toISOString();
  memos.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
  saveMemos();
}

function getFilteredMemos() {
  if (currentFilter === "pinned") return memos.filter((m) => m.pinned);
  return memos;
}

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function render() {
  const filtered = getFilteredMemos();

  memosCount.textContent =
    currentFilter === "pinned"
      ? `고정 메모 ${filtered.length}개`
      : `${memos.length}개의 메모`;

  emptyState.classList.toggle("hidden", filtered.length > 0);

  memoList.innerHTML = filtered
    .map(
      (m) => `
    <li class="memo-card ${m.pinned ? "pinned" : ""}" data-id="${m.id}">
      <div class="memo-card-header">
        <span class="memo-card-title">${escapeHtml(m.title || "제목 없음")}</span>
        <div class="memo-card-actions">
          <button type="button" class="pin-btn ${m.pinned ? "pin-active" : ""}" title="${m.pinned ? "고정 해제" : "고정"}">📌</button>
          <button type="button" class="edit-btn" title="수정">✏️</button>
          <button type="button" class="delete-btn" title="삭제">🗑️</button>
        </div>
      </div>
      ${m.content ? `<div class="memo-card-content">${escapeHtml(m.content)}</div>` : ""}
      <div class="memo-card-time">${formatDate(m.updatedAt)}</div>
    </li>
  `
    )
    .join("");

  memoList.querySelectorAll(".memo-card").forEach((card) => {
    const id = card.dataset.id;
    card.querySelector(".pin-btn").addEventListener("click", () => togglePin(id));
    card.querySelector(".edit-btn").addEventListener("click", () => startEdit(id));
    card.querySelector(".delete-btn").addEventListener("click", () => deleteMemo(id));
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function startEdit(id) {
  const memo = memos.find((m) => m.id === id);
  if (!memo) return;
  editingId = id;
  titleInput.value = memo.title;
  contentInput.value = memo.content;
  btnCancel.hidden = false;
  titleInput.focus();
}

function cancelEdit() {
  editingId = null;
  form.reset();
  btnCancel.hidden = true;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title && !content) return;

  if (editingId) {
    updateMemo(editingId, { title, content });
    cancelEdit();
  } else {
    addMemo(title, content);
    form.reset();
  }
});

btnCancel.addEventListener("click", cancelEdit);

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    currentFilter = tab.dataset.filter;
    render();
  });
});

render();

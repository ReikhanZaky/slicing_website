// biar tidak hilang saat refresh
let books = JSON.parse(localStorage.getItem("bacaanku-books")) || [];

let currentFilter = "all";

// ---------- ELEMEN DOM ----------
const form = document.getElementById("bookForm");
const bookList = document.getElementById("bookList");
const emptyState = document.getElementById("emptyState");
const filterBtns = document.querySelectorAll(".filter__btn");
const statTotal = document.getElementById("statTotal");
const statRead = document.getElementById("statRead");
const statUnread = document.getElementById("statUnread");


function saveBooks() {
  localStorage.setItem("bacaanku-books", JSON.stringify(books));
}


function renderBooks() {
  let visibleBooks = books;
  if (currentFilter === "read") {
    visibleBooks = books.filter((b) => b.read);
  } else if (currentFilter === "unread") {
    visibleBooks = books.filter((b) => !b.read);
  }

  bookList.innerHTML = "";

  if (visibleBooks.length === 0) {
    emptyState.hidden = false;
    if (books.length === 0) {
      emptyState.textContent = "Belum ada buku. Yuk tambahkan bacaan pertamamu! ✨";
    } else {
      emptyState.textContent = "Tidak ada buku pada kategori ini.";
    }
  } else {
    emptyState.hidden = true;
  }

  visibleBooks.forEach((book) => {
    const card = document.createElement("article");
    card.className = "book" + (book.read ? " is-read" : "");

    card.innerHTML = `
      <div class="book__info">
        <h3 class="book__title">${escapeHtml(book.title)}</h3>
        <p class="book__author">oleh ${escapeHtml(book.author)}</p>
      </div>
      <div class="book__actions">
        <button
          class="icon-btn ${book.read ? "icon-btn--done" : ""}"
          data-action="toggle"
          data-id="${book.id}"
          title="${book.read ? "Tandai belum dibaca" : "Tandai selesai"}"
        >${book.read ? "↺" : "✓"}</button>
        <button
          class="icon-btn icon-btn--delete"
          data-action="delete"
          data-id="${book.id}"
          title="Hapus buku"
        >✕</button>
      </div>
    `;

    bookList.appendChild(card);
  });

  updateStats();
}

// UPDATE
function updateStats() {
  const total = books.length;
  const readCount = books.filter((b) => b.read).length;
  const unreadCount = total - readCount;

  statTotal.textContent = total;
  statRead.textContent = readCount;
  statUnread.textContent = unreadCount;
}

// TAMBAH BUKU
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const author = document.getElementById("author").value.trim();

  if (!title || !author) return;

  const newBook = {
    id: Date.now().toString(),
    title: title,
    author: author,
    read: false,
  };

  books.push(newBook);
  saveBooks();
  renderBooks();
  form.reset();
  document.getElementById("title").focus();
});

// EVENT TOMBOL DI KARTU
bookList.addEventListener("click", function (e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "toggle") {
    const book = books.find((b) => b.id === id);
    if (book) book.read = !book.read;
  } else if (action === "delete") {
    books = books.filter((b) => b.id !== id);
  }

  saveBooks();
  renderBooks();
});

// FILTER BUTTONS
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderBooks();
  });
});

// keamanan sederhana
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

renderBooks();
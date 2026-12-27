const starterBooks = [
  {id:1,title:"The Midnight Library",author:"Matt Haig",status:"Currently Reading",color:"sage"},
  {id:2,title:"The Alchemist",author:"Paulo Coelho",status:"Completed",color:"gold"},
  {id:3,title:"Pride and Prejudice",author:"Jane Austen",status:"Want to Read",color:"rose"},
  {id:4,title:"Atomic Habits",author:"James Clear",status:"Completed",color:"blue"}
];

let books = JSON.parse(localStorage.getItem("booknest-books")) || starterBooks;
let currentFilter = "All";
let searchTerm = "";

const grid = document.getElementById("bookGrid");
const emptyState = document.getElementById("emptyState");
const dialog = document.getElementById("bookDialog");
const form = document.getElementById("bookForm");

function saveBooks() {
  localStorage.setItem("booknest-books", JSON.stringify(books));
}

function updateStats() {
  document.getElementById("totalCount").textContent = books.length;
  document.getElementById("readingCount").textContent = books.filter(book => book.status === "Currently Reading").length;
  document.getElementById("finishedCount").textContent = books.filter(book => book.status === "Completed").length;
  document.getElementById("wishlistCount").textContent = books.filter(book => book.status === "Want to Read").length;
}

function renderBooks() {
 const visibleBooks = books.filter(book => {
    const matchesFilter = currentFilter === "All" || book.status === currentFilter;

    const matchesSearch =
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
});
  grid.innerHTML = "";
  emptyState.hidden = visibleBooks.length > 0;

  visibleBooks.forEach(book => {
    const card = document.createElement("article");
    card.className = "book-card";
    const cover = document.createElement("div");
    cover.className = `cover ${book.color}`;
    const rule = document.createElement("span");
    rule.className = "cover-rule";
    const title = document.createElement("span");
    title.className = "cover-title";
    title.textContent = book.title;
    cover.append(rule, title);

    const info = document.createElement("div");
    info.className = "book-info";
    const heading = document.createElement("h3");
    heading.textContent = book.title;
    const author = document.createElement("p");
    author.textContent = `by ${book.author}`;
    const bottom = document.createElement("div");
    bottom.className = "book-bottom";
    const status = document.createElement("span");
    status.className = "status";
    status.textContent = book.status;
    const remove = document.createElement("button");
    remove.className = "remove-book";
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove ${book.title}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      books = books.filter(item => item.id !== book.id);
      saveBooks();
      renderBooks();
    });
    const edit = document.createElement("button");
edit.className = "edit-book";
edit.type = "button";
edit.textContent = "✏️ Edit";

edit.addEventListener("click", () => {
    const pages = prompt("Pages read:", book.pagesRead || 0);
    if (pages === null) return;

    const rating = prompt("Rating (0 to 5):", book.rating || 0);
    if (rating === null) return;

    const status = prompt(
        "Enter status: Currently Reading, Completed, Want to Read",
        book.status
    );
    if (status === null) return;

    const newPages = Number(pages);
    const newRating = Number(rating);
    const validStatuses = ["Currently Reading", "Completed", "Want to Read"];

    if (!Number.isInteger(newPages) || newPages < 0 || newPages > book.totalPages ||
        !Number.isInteger(newRating) || newRating < 0 || newRating > 5 ||
        !validStatuses.includes(status)) {
        alert("Please enter valid details!");
        return;
    }

    book.pagesRead = newPages;
    book.rating = newRating;
    book.status = status;

    saveBooks();
    renderBooks();
});

bottom.append(status, edit, remove);
    const progress = document.createElement("div");
progress.className = "book-progress";

const percentage = book.totalPages
    ? Math.min(100, Math.round((book.pagesRead / book.totalPages) * 100))
    : 0;

progress.innerHTML = `
    <div class="progress-label">
        <span>Reading progress</span>
        <strong>${percentage}%</strong>
    </div>
    <div class="progress-track">
        <div class="progress-fill" style="width: ${percentage}%"></div>
    </div>
    <small>${book.pagesRead || 0} / ${book.totalPages || 0} pages</small>
`;

const rating = document.createElement("div");
rating.className = "book-rating";

rating.textContent = book.rating
    ? "★".repeat(book.rating) + "☆".repeat(5 - book.rating)
    : "Not rated";

info.append(heading, author, rating, progress, bottom);
    card.append(cover, info);
    grid.append(card);
  });
  updateStats();
}

function openDialog() {
  form.reset();
  dialog.showModal();
  document.getElementById("bookTitle").focus();
}

document.getElementById("openAdd").addEventListener("click", openDialog);
document.getElementById("emptyAdd").addEventListener("click", openDialog);
document.getElementById("closeDialog").addEventListener("click", () => dialog.close());

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("bookTitle").value.trim();
  const author = document.getElementById("bookAuthor").value.trim();
  const totalPages = Number(document.getElementById("totalPages").value);
const pagesRead = Number(document.getElementById("pagesRead").value);
  if (!title || !author) return;

  books.unshift({
    id: Date.now(),
    title,
    author,
    totalPages,
    pagesRead,
    rating: Number(document.getElementById("bookRating").value),
    status: document.getElementById("bookStatus").value,
    color: document.getElementById("bookColor").value
});
  saveBooks();
  renderBooks();
  dialog.close();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active").classList.remove("active");
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderBooks();
  });
});
document.getElementById("searchInput").addEventListener("input", event => {
    searchTerm = event.target.value.toLowerCase().trim();
    renderBooks();
});
renderBooks();

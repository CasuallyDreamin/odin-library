const library = []; // in-memory “database”

function Book(id, name, author, description, pages, genre, cover) {
    if (!new.target) throw Error("Book constructor must be used with 'new'");
    this.id = id;
    this.name = name;
    this.author = author;
    this.description = description;
    this.pages = pages;
    this.genre = genre;
    this.cover = cover;
}

function addBookToLibrary(bookData) {
    const newBook = new Book(
        crypto.randomUUID(),
        bookData.name,
        bookData.author,
        bookData.description,
        bookData.pages,
        bookData.genre,
        bookData.cover
    );
    library.push(newBook);
    saveLibrary(); // persist immediately
    return newBook;
}

// Save library to localStorage
function saveLibrary() {
    localStorage.setItem("library", JSON.stringify(library));
}

// Load initial data: books.json + locally added books
async function loadBooks() {
    try {
        const response = await fetch('./books.json');
        const books = await response.json();
        books.forEach(book => addBookToLibrary(book));

        // Load user-added books from localStorage
        const stored = localStorage.getItem("library");
        if (stored) {
            const localBooks = JSON.parse(stored);
            localBooks.forEach(book => {
                if (!library.some(b => b.name === book.name && b.author === book.author)) {
                    library.push(book); // push directly, do NOT save
                }
            });
        }

        renderBooks();

    } catch (error) {
        console.error("Error loading books:", error);
    }
}

const sidebarToggle = document.querySelector('.sidebar-toggle');
const sidebar = document.querySelector('nav');

sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

const profile = document.querySelector('.profile');
profile.addEventListener('click', () => {
    profile.querySelector('.profile-dropdown').classList.toggle('open');
});
    
function generateBookCard(book) {
    const card = document.createElement("div");
    card.className = "book-card";

    const image = document.createElement("img");
    image.src = book.cover;
    image.alt = book.name + " Image";
    image.className = "book-cover";

    const info = document.createElement("div");
    info.className = "book-info";

    const title = document.createElement("h3");
    title.textContent = book.name;

    const author = document.createElement("p");
    author.className = "author";
    author.textContent = `by ${book.author}`;

    const description = document.createElement("p");
    description.className = "description";
    description.textContent = book.description;

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `${book.pages} pages • ${book.genre}`;

    const readStatusBtn = document.createElement("button");
    readStatusBtn.className = "read-status";
    book.read = book.read || false;
    readStatusBtn.textContent = book.read ? "Read ✅" : "Unread ❌";
    readStatusBtn.addEventListener("click", () => {
        book.read = !book.read;
        readStatusBtn.textContent = book.read ? "Read ✅" : "Unread ❌";
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-book";
    deleteBtn.textContent = "Delete 🗑️";
    deleteBtn.addEventListener("click", () => {
        const index = library.findIndex(b => b.id === book.id);
        if (index > -1) library.splice(index, 1);
        card.remove();
    });

    info.append(title, author, description, meta, readStatusBtn, deleteBtn);
    card.append(image, info);

    return card;
}

function renderBooks() {
    const contentSection = document.querySelector(".content");
    contentSection.innerHTML = ""; // clear existing
    library.forEach(book => contentSection.appendChild(generateBookCard(book)));
}


document.addEventListener("DOMContentLoaded", () => {
    const addBookBtn = document.querySelector(".add-book");
    const addBookFormModal = document.getElementById("add-book-form");
    const cancelBtn = document.getElementById("cancel-add-book");
    const bookForm = document.getElementById("book-form");
    const contentSection = document.querySelector(".content");

    addBookBtn.addEventListener("click", () => addBookFormModal.classList.add("visible"));
    cancelBtn.addEventListener("click", () => {
        addBookFormModal.classList.remove("visible");
        bookForm.reset();
    });

    bookForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const formData = new FormData(bookForm);
        const newBookData = {
            name: formData.get("name"),
            author: formData.get("author"),
            description: formData.get("description"),
            pages: parseInt(formData.get("pages")),
            genre: formData.get("genre"),
            cover: formData.get("cover") || "https://via.placeholder.com/150x220?text=Book+Cover"
        };

        const newBook = addBookToLibrary(newBookData);
        contentSection.appendChild(generateBookCard(newBook));

        addBookFormModal.classList.remove("visible");
        bookForm.reset();
    });

    loadBooks();
});
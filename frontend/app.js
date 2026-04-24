const API = '/api/books';
let books = [];
let activeBookId = null;
let modalRating = 0;

const bookBody = document.getElementById('bookBody');
const addRowBtn = document.getElementById('addRowBtn');
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalSave = document.getElementById('modalSave');
const coverInput = document.getElementById('coverInput');
const coverUploadBtn = document.getElementById('coverUploadBtn');
const starPicker = document.getElementById('starPicker');

const STATUS_LABELS = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
  shelved: 'Shelved'
};

async function fetchBooks() {
  const res = await fetch(API);
  books = await res.json();
  renderTable();
}

function renderTable() {
  bookBody.innerHTML = '';
  books.forEach(book => bookBody.appendChild(buildRow(book)));
}

function buildRow(book) {
  const tr = document.createElement('tr');
  tr.dataset.id = book.id;

  const progress = book.total_pages > 0
    ? Math.min(100, Math.round((book.pages_read / book.total_pages) * 100))
    : 0;

  const stars = book.rating > 0
    ? '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating)
    : '☆☆☆☆☆';

  tr.innerHTML = `
    <td>
      ${book.cover_image
        ? `<img class="cover-thumb" src="${book.cover_image}" alt="cover" />`
        : `<div class="cover-placeholder" title="Open to add cover">📖</div>`}
    </td>
    <td>
      <span class="cell-text ${!book.title ? 'empty' : ''}" data-field="title">
        ${book.title || 'Untitled'}
      </span>
    </td>
    <td>
      <span class="cell-text ${!book.author ? 'empty' : ''}" data-field="author">
        ${book.author || 'Unknown author'}
      </span>
    </td>
    <td>
      <span class="cell-text ${!book.genre ? 'empty' : ''}" data-field="genre">
        ${book.genre || 'No genre'}
      </span>
    </td>
    <td>
      <span class="status-pill status-${book.status}" data-field="status">
        ${STATUS_LABELS[book.status]}
      </span>
    </td>
    <td>
      <div class="progress-wrap">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${progress}%"></div>
        </div>
        <span class="progress-label">${progress}%</span>
      </div>
    </td>
    <td>
      <span class="stars ${book.rating === 0 ? 'empty' : ''}">${stars}</span>
    </td>
    <td>
      <button class="delete-btn" title="Delete">✕</button>
    </td>
  `;

  tr.querySelector('.delete-btn').addEventListener('click', e => {
    e.stopPropagation();
    deleteBook(book.id);
  });

  tr.addEventListener('click', () => openModal(book.id));

  return tr;
}

function openModal(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;
  activeBookId = id;

  document.getElementById('mTitle').value = book.title || '';
  document.getElementById('mAuthor').value = book.author || '';
  document.getElementById('mGenre').value = book.genre || '';
  document.getElementById('mStatus').value = book.status || 'not_started';
  document.getElementById('mPagesRead').value = book.pages_read || 0;
  document.getElementById('mTotalPages').value = book.total_pages || 0;
  document.getElementById('mDescription').value = book.description || '';

  modalRating = book.rating || 0;
  updateStarPicker(modalRating);
  updateModalCover(book.cover_image);

  modalOverlay.classList.add('open');
}

function closeModal() {
  modalOverlay.classList.remove('open');
  activeBookId = null;
}

function updateModalCover(src) {
  const modalCover = document.getElementById('modalCover');
  const existing = modalCover.querySelector('img');
  if (existing) existing.remove();
  const noText = modalCover.querySelector('span');

  if (src) {
    const img = document.createElement('img');
    img.src = src;
    modalCover.insertBefore(img, modalCover.firstChild);
    if (noText) noText.style.display = 'none';
  } else {
    if (noText) noText.style.display = '';
  }
}

function updateStarPicker(value) {
  starPicker.querySelectorAll('span').forEach(s => {
    s.classList.toggle('active', parseInt(s.dataset.value) <= value);
  });
}

async function saveModal() {
  if (!activeBookId) return;
  const body = {
    title: document.getElementById('mTitle').value,
    author: document.getElementById('mAuthor').value,
    genre: document.getElementById('mGenre').value,
    status: document.getElementById('mStatus').value,
    pages_read: parseInt(document.getElementById('mPagesRead').value) || 0,
    total_pages: parseInt(document.getElementById('mTotalPages').value) || 0,
    description: document.getElementById('mDescription').value,
    rating: modalRating
  };

  await fetch(`${API}/${activeBookId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  closeModal();
  fetchBooks();
}

async function addBook() {
  await fetch(API, { method: 'POST' });
  await fetchBooks();
  const newBook = books[0];
  if (newBook) openModal(newBook.id);
}

async function deleteBook(id) {
  if (!confirm('Delete this book?')) return;
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  fetchBooks();
}

starPicker.addEventListener('click', e => {
  const star = e.target.closest('[data-value]');
  if (!star) return;
  const val = parseInt(star.dataset.value);
  modalRating = modalRating === val ? 0 : val;
  updateStarPicker(modalRating);
});

coverUploadBtn.addEventListener('click', () => coverInput.click());

coverInput.addEventListener('change', async () => {
  if (!coverInput.files[0] || !activeBookId) return;
  const form = new FormData();
  form.append('cover', coverInput.files[0]);
  const res = await fetch(`${API}/${activeBookId}/cover`, { method: 'POST', body: form });
  const data = await res.json();
  updateModalCover(data.cover_image);
  const book = books.find(b => b.id === activeBookId);
  if (book) book.cover_image = data.cover_image;
  renderTable();
});

addRowBtn.addEventListener('click', addBook);
modalClose.addEventListener('click', closeModal);
modalSave.addEventListener('click', saveModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

fetchBooks();

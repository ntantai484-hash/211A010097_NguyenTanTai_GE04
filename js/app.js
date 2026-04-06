// Dữ liệu phim
const movies = [
  {
    id: 1,
    title: "Titanic",
    year: 1997,
    genre: ["Romance", "Drama"],
    poster: "images/titanic.jpg",
    description: "Câu chuyện tình yêu lãng mạn và bi thảm trên chuyến tàu viễn dương Titanic huyền thoại. Xoay quanh tình yêu mãnh liệt giữa Rose và Jack, bất chấp khoảng cách giai cấp.",
    director: "James Cameron",
    cast: ["Leonardo DiCaprio", "Kate Winslet"]
  },
  {
    id: 2,
    title: "Avengers",
    year: 2012,
    genre: ["Action", "Sci-Fi"],
    poster: "images/avengers.jpg",
    description: "Khi Loki và đội quân ngoài hành tinh đe dọa Trái Đất, giám đốc SHIELD Nick Fury phải tập hợp một đội gồm các siêu anh hùng mạnh nhất để giải cứu thế giới.",
    director: "Joss Whedon",
    cast: ["Robert Downey Jr.", "Chris Evans", "Scarlett Johansson"]
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    genre: ["Action", "Crime", "Drama"],
    poster: "images/batman.jpg",
    description: "Batman, James Gordon và Harvey Dent phải đối mặt với một tên tội phạm thiên tài, tàn bạo mang tên Joker - kẻ muốn gieo rắc sự hỗn loạn và sợ hãi cho thành phố Gotham.",
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"]
  },
  {
    id: 4,
    title: "Frozen",
    year: 2013,
    genre: ["Animation", "Fantasy", "Adventure"],
    poster: "images/frozen.jpg",
    description: "Nàng công chúa dũng cảm Anna lập một nhóm cùng với Kristoff thô lỗ và chú tuần lộc trung thành của anh để tìm chị gái Elsa, người có sức mạnh khống chế băng tuyết.",
    director: "Chris Buck, Jennifer Lee",
    cast: ["Kristen Bell", "Idina Menzel", "Jonathan Groff"]
  }
];

// Trạng thái ứng dụng
let selectedGenres = new Set();
let searchQuery = '';

// DOM Elements
const movieListEl = document.getElementById('movieList');
const genreFiltersEl = document.getElementById('genreFilters');
const searchInput = document.getElementById('searchInput');
const noResultsEl = document.getElementById('noResults');
const themeToggle = document.getElementById('checkbox');
const modal = document.getElementById('movieModal');
const closeModalBtn = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');

// --- 1. THEME MANAGEMENT ---
function initTheme() {
  const currentTheme = localStorage.getItem('theme') || 'light';
  if (currentTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    themeToggle.checked = true;
  }
}

themeToggle.addEventListener('change', function(e) {
  if (e.target.checked) {
    document.body.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
  } else {
    document.body.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
  }
});

// --- 2. RENDER MOVIES ---
function renderMovies(moviesToRender) {
  movieListEl.innerHTML = '';
  
  if (moviesToRender.length === 0) {
    noResultsEl.classList.remove('hidden');
    return;
  }
  
  noResultsEl.classList.add('hidden');
  
  moviesToRender.forEach(movie => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML = `
      <div class="card-image-wrapper">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy">
      </div>
      <div class="card-content">
        <h3 class="card-title">${movie.title}</h3>
        <div class="card-meta">
          <span class="card-genre">${movie.genre[0]}</span>
          <span class="card-year">${movie.year}</span>
        </div>
      </div>
    `;
    
    // Gắn event để mở modal
    card.addEventListener('click', () => openModal(movie));
    
    movieListEl.appendChild(card);
  });
}

// --- 3. DYNAMIC GENRE FILTERS ---
function initGenreFilters() {
  // Lấy tất cả thể loại từ mảng phim, dùng Set để loại bỏ trùng lặp
  const genres = new Set();
  movies.forEach(movie => {
    movie.genre.forEach(g => genres.add(g));
  });

  const sortedGenres = Array.from(genres).sort();

  genreFiltersEl.innerHTML = '';
  sortedGenres.forEach(genre => {
    const label = document.createElement('label');
    label.className = 'filter-label';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = genre;
    checkbox.className = 'filter-checkbox';
    
    checkbox.addEventListener('change', handleGenreChange);
    
    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(genre));
    
    genreFiltersEl.appendChild(label);
  });
}

// --- 4. FILTERING & SEARCHING ---
function filterAndRender() {
  let filteredMovies = movies;

  // Lọc theo từ khóa tìm kiếm
  if (searchQuery) {
    const lowerQuery = searchQuery.toLowerCase();
    filteredMovies = filteredMovies.filter(movie => 
      movie.title.toLowerCase().includes(lowerQuery)
    );
  }

  // Lọc theo thể loại
  if (selectedGenres.size > 0) {
    filteredMovies = filteredMovies.filter(movie => 
      movie.genre.some(g => selectedGenres.has(g))
    );
  }

  renderMovies(filteredMovies);
}

function handleGenreChange(e) {
  if (e.target.checked) {
    selectedGenres.add(e.target.value);
  } else {
    selectedGenres.delete(e.target.value);
  }
  filterAndRender();
}

// DEBOUNCE FUNCTION
function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func.apply(null, args);
    }, delay);
  };
}

// Lắng nghe sự kiện input với debounce
const handleSearchInput = debounce((e) => {
  searchQuery = e.target.value.trim();
  filterAndRender();
}, 400);

searchInput.addEventListener('input', handleSearchInput);

// --- 5. MODAL ---
function openModal(movie) {
  const genreTags = movie.genre.map(g => `<span class="genre-tag">${g}</span>`).join('');
  
  modalBody.innerHTML = `
    <img src="${movie.poster}" alt="${movie.title}" class="modal-poster">
    <div class="modal-info">
      <h2 class="modal-title">${movie.title} (${movie.year})</h2>
      <div class="modal-genre">${genreTags}</div>
      <p class="modal-description">${movie.description}</p>
      <div style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; color: var(--text-color);">
        <p><strong><span style="font-size: 1.2em;">🎥</span> Đạo diễn:</strong> ${movie.director}</p>
        <p><strong><span style="font-size: 1.2em;">🎭</span> Diễn viên:</strong> ${movie.cast.join(', ')}</p>
      </div>
    </div>
  `;
  
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // Ngăn cuộn trang phía sau
}

function closeModal() {
  modal.classList.add('hidden');
  document.body.style.overflow = 'auto'; // Cho phép cuộn lại
}

closeModalBtn.addEventListener('click', closeModal);

// Đóng modal khi click ra ngoài nội dung
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

// Đóng modal khi nhấn ESC
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});

// --- INIT APP ---
function initApp() {
  initTheme();
  initGenreFilters();
  renderMovies(movies);
}

document.addEventListener('DOMContentLoaded', initApp);
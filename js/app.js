// ===== APP INITIALIZATION =====
document.addEventListener('DOMContentLoaded', async () => {
    initNavigation();
    initScrollEffects();
    await loadCategories();
    await loadFeaturedBooks();
    await loadRecentBooks();
    await updateAuthNav();
});

// ===== NAVIGATION =====
function initNavigation() {
    const toggle = document.getElementById('mobileToggle');
    const navLinks = document.getElementById('navLinks');

    if (toggle) {
        toggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = toggle.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        });
    }
}

// ===== SCROLL EFFECTS =====
function initScrollEffects() {
    const header = document.getElementById('header');
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
        if (backToTop) {
            backToTop.classList.toggle('visible', window.scrollY > 400);
        }
    });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

// ===== UPDATE AUTH NAVIGATION =====
async function updateAuthNav() {
    const authNav = document.getElementById('authNav');
    if (!authNav) return;

    try {
        const user = await Auth.getCurrentUser();
        if (user) {
            authNav.innerHTML = `
                <div style="display:flex;gap:8px;align-items:center;">
                    <a href="dashboard.html" class="btn btn-sm btn-primary">
                        <i class="fas fa-tachometer-alt"></i> Dashboard
                    </a>
                </div>
            `;
        } else {
            authNav.innerHTML = `
                <div style="display:flex;gap:8px;align-items:center;">
                    <a href="login.html" class="nav-link">Login</a>
                    <a href="register.html" class="btn btn-sm btn-primary">Sign Up</a>
                </div>
            `;
        }
    } catch (e) {
        authNav.innerHTML = `
            <a href="login.html" class="btn btn-sm btn-primary">Login</a>
        `;
    }
}

// ===== LOAD CATEGORIES =====
async function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;

    // Show skeletons while loading
    grid.innerHTML = Array(8).fill(`
        <div class="category-card">
            <div class="skeleton" style="width:60px;height:60px;border-radius:12px;margin:0 auto 15px"></div>
            <div class="skeleton" style="height:16px;width:80%;margin:0 auto 8px"></div>
            <div class="skeleton" style="height:12px;width:50%;margin:0 auto"></div>
        </div>
    `).join('');

    try {
        const { data: categories } = await Books.getCategories();

        if (categories && categories.length > 0) {
            const colorClasses = ['cover-bg-1','cover-bg-2','cover-bg-3','cover-bg-4','cover-bg-5','cover-bg-6','cover-bg-7','cover-bg-8'];
            const defaultIcons = ['fa-calculator','fa-flask','fa-pen-fancy','fa-landmark','fa-globe-africa','fa-laptop-code','fa-palette','fa-book-open'];

            grid.innerHTML = categories.map((cat, i) => `
                <div class="category-card" onclick="window.location.href='catalog.html?category=${encodeURIComponent(cat.name)}'">
                    <div class="cat-icon">
                        <i class="fas ${cat.icon || defaultIcons[i % defaultIcons.length]}"></i>
                    </div>
                    <h3>${cat.name}</h3>
                    <span class="cat-count">${cat.book_count || 0} Books</span>
                </div>
            `).join('');
        } else {
            showDefaultCategories(grid);
        }
    } catch (e) {
        showDefaultCategories(grid);
    }
}

function showDefaultCategories(grid) {
    const defaults = [
        { name: 'Mathematics', icon: 'fa-calculator', count: 45 },
        { name: 'Science', icon: 'fa-flask', count: 62 },
        { name: 'English', icon: 'fa-pen-fancy', count: 38 },
        { name: 'History', icon: 'fa-landmark', count: 29 },
        { name: 'Geography', icon: 'fa-globe-africa', count: 24 },
        { name: 'Computer Science', icon: 'fa-laptop-code', count: 51 },
        { name: 'Arts', icon: 'fa-palette', count: 18 },
        { name: 'General Knowledge', icon: 'fa-book-open', count: 33 }
    ];

    grid.innerHTML = defaults.map(cat => `
        <div class="category-card" onclick="window.location.href='catalog.html?category=${encodeURIComponent(cat.name)}'">
            <div class="cat-icon"><i class="fas ${cat.icon}"></i></div>
            <h3>${cat.name}</h3>
            <span class="cat-count">${cat.count} Books</span>
        </div>
    `).join('');
}

// ===== LOAD BOOKS =====
async function loadFeaturedBooks() {
    const grid = document.getElementById('featuredBooksGrid');
    if (!grid) return;

    showBookSkeletons(grid, 4);

    try {
        const { data: books } = await Books.getFeatured();
        if (books && books.length > 0) {
            renderBooks(grid, books);
        } else {
            renderDemoBooks(grid);
        }
    } catch (e) {
        renderDemoBooks(grid);
    }
}

async function loadRecentBooks() {
    const grid = document.getElementById('recentBooksGrid');
    if (!grid) return;

    showBookSkeletons(grid, 4);

    try {
        const { data: books } = await Books.getAll(8, 0);
        if (books && books.length > 0) {
            renderBooks(grid, books);
        } else {
            renderDemoBooks(grid);
        }
    } catch (e) {
        renderDemoBooks(grid);
    }
}

function showBookSkeletons(grid, count) {
    grid.innerHTML = Array(count).fill(`
        <div class="book-card">
            <div class="skeleton" style="height:200px"></div>
            <div style="padding:18px">
                <div class="skeleton" style="height:12px;width:40%;margin-bottom:8px"></div>
                <div class="skeleton" style="height:16px;width:90%;margin-bottom:6px"></div>
                <div class="skeleton" style="height:12px;width:60%;margin-bottom:12px"></div>
                <div class="skeleton" style="height:32px"></div>
            </div>
        </div>
    `).join('');
}

function renderBooks(grid, books) {
    const colors = ['cover-bg-1','cover-bg-2','cover-bg-3','cover-bg-4','cover-bg-5','cover-bg-6','cover-bg-7','cover-bg-8'];

    grid.innerHTML = books.map((book, i) => `
        <div class="book-card" onclick="openBook(${book.id})">
            <div class="book-cover ${book.cover_url ? '' : colors[i % colors.length]}">
                ${book.cover_url
                    ? `<img src="${book.cover_url}" alt="${book.title}">`
                    : `<div class="cover-placeholder">
                        <i class="fas fa-book"></i>
                        <span>${book.category || 'Book'}</span>
                       </div>`
                }
                ${book.is_featured ? '<span class="book-badge">Featured</span>' : ''}
            </div>
            <div class="book-info">
                <span class="book-category">${book.category || 'General'}</span>
                <h3>${book.title}</h3>
                <p class="book-author">by ${book.author || 'Unknown'}</p>
                <div class="book-actions">
                    <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); readBook(${book.id})">
                        <i class="fas fa-book-reader"></i> Read
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); downloadBook(${book.id})" style="border:1px solid var(--border);color:var(--text-dark);">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderDemoBooks(grid) {
    const demoBooks = [
        { id: 1, title: 'Introduction to Algebra', author: 'James Stewart', category: 'Mathematics', is_featured: true },
        { id: 2, title: 'Fundamentals of Physics', author: 'David Halliday', category: 'Science', is_featured: true },
        { id: 3, title: 'English Literature Anthology', author: 'Sarah Collins', category: 'English', is_featured: false },
        { id: 4, title: 'World History: A Brief Guide', author: 'Michael Chen', category: 'History', is_featured: true },
        { id: 5, title: 'Computer Science Basics', author: 'Ada Johnson', category: 'Computer Science', is_featured: false },
        { id: 6, title: 'Biology: The Living World', author: 'Neil Campbell', category: 'Science', is_featured: true },
        { id: 7, title: 'Creative Arts Workshop', author: 'Emily Rose', category: 'Arts', is_featured: false },
        { id: 8, title: 'Geography of Our Planet', author: 'Mark Williams', category: 'Geography', is_featured: false },
    ];
    renderBooks(grid, demoBooks);
}

// ===== BOOK ACTIONS =====
function openBook(id) {
    window.location.href = `reader.html?id=${id}`;
}

function readBook(id) {
    window.location.href = `reader.html?id=${id}`;
}

async function downloadBook(id) {
    try {
        const { data: book } = await Books.getById(id);
        if (book && book.file_url) {
            window.open(book.file_url, '_blank');
            await Books.incrementDownloads(id);
            showToast('Download started!', 'success');
        } else {
            showToast('Download link not available', 'error');
        }
    } catch (e) {
        showToast('This is a demo. Add real books in Admin panel.', 'error');
    }
}

// ===== HERO SEARCH =====
function heroSearchAction() {
    const query = document.getElementById('heroSearch').value;
    const category = document.getElementById('heroCategory').value;
    let url = 'catalog.html?';
    if (query) url += `q=${encodeURIComponent(query)}&`;
    if (category) url += `category=${encodeURIComponent(category)}`;
    window.location.href = url;
}

// Enter key search
const heroSearchInput = document.getElementById('heroSearch');
if (heroSearchInput) {
    heroSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') heroSearchAction();
    });
}

// ===== TOAST NOTIFICATION =====
function showToast(message, type = '') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
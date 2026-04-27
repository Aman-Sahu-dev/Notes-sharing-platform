const API_BASE = ''; // Adjust if needed

// --- Utility Functions ---
const getToken = () => localStorage.getItem('jwt_token');
const setToken = (token) => localStorage.setItem('jwt_token', token);
const removeToken = () => localStorage.removeItem('jwt_token');

const getAuthHeaders = () => {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const showAlert = (elementId, message, type = 'error') => {
    const alertEl = document.getElementById(elementId);
    if (!alertEl) return;
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
    alertEl.style.display = 'block';
    setTimeout(() => { alertEl.style.display = 'none'; }, 5000);
};

const toggleLoading = (btnId, isLoading) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');
    
    if (isLoading) {
        btn.disabled = true;
        if(text) text.style.display = 'none';
        if(loader) loader.style.display = 'inline-block';
    } else {
        btn.disabled = false;
        if(text) text.style.display = 'inline-block';
        if(loader) loader.style.display = 'none';
    }
};

const checkAuth = () => {
    const token = getToken();
    const isAuthPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html');
    
    if (!token && !isAuthPage) {
        window.location.href = 'login.html';
    } else if (token && isAuthPage) {
        window.location.href = 'index.html';
    }
};

const handleUnauthorized = (response) => {
    if (response.status === 401 || response.status === 403) {
        removeToken();
        window.location.href = 'login.html';
        return true;
    }
    return false;
};

// Global state for search
let allNotes = [];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    const path = window.location.pathname;
    if (path.endsWith('login.html') || path === '/login.html') {
        setupLogin();
    } else if (path.endsWith('register.html') || path === '/register.html') {
        setupRegister();
    } else {
        setupDashboard();
    }
});

// --- Login Page Logic ---
function setupLogin() {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        toggleLoading('loginBtn', true);
        
        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            if (res.ok) {
                const text = await res.text();
                let token = text;
                try {
                    const data = JSON.parse(text);
                    if(data.token) token = data.token;
                    else if(data.jwt) token = data.jwt;
                } catch(e) {}
                
                setToken(token);
                window.location.href = 'index.html';
            } else {
                showAlert('loginAlert', 'Invalid credentials.');
            }
        } catch (error) {
            showAlert('loginAlert', 'Failed to connect.');
        } finally {
            toggleLoading('loginBtn', false);
        }
    });
}

// --- Register Page Logic ---
function setupRegister() {
    const form = document.getElementById('registerForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;
        const password = document.getElementById('regPassword').value;
        
        toggleLoading('registerBtn', true);
        
        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, username, email, phone, password })
            });
            
            if (res.ok) {
                showAlert('registerAlert', 'Registration successful!', 'success');
                setTimeout(() => window.location.href = 'login.html', 2000);
            } else {
                const text = await res.text();
                showAlert('registerAlert', text || 'Registration failed.');
            }
        } catch (error) {
            showAlert('registerAlert', 'Failed to connect.');
        } finally {
            toggleLoading('registerBtn', false);
        }
    });
}

// --- Dashboard Logic ---
function setupDashboard() {
    fetchNotes();
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        removeToken();
        window.location.href = 'login.html';
    });
    
    // Search Listener
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filteredNotes = allNotes.filter(note => 
                note.title.toLowerCase().includes(term) || 
                note.content.toLowerCase().includes(term)
            );
            renderNotes(filteredNotes);
        });
    }

    // Auto-resize compose textarea
    const noteContent = document.getElementById('noteContent');
    if (noteContent) {
        noteContent.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }

    // Add Note
    const addNoteForm = document.getElementById('addNoteForm');
    if (addNoteForm) {
        addNoteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('noteTitle').value;
            const content = document.getElementById('noteContent').value;
            
            toggleLoading('addNoteBtn', true);
            
            try {
                const res = await fetch(`${API_BASE}/notes`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...getAuthHeaders()
                    },
                    body: JSON.stringify({ title, content })
                });
                
                if (!handleUnauthorized(res)) {
                    if (res.ok) {
                        document.getElementById('noteTitle').value = '';
                        document.getElementById('noteContent').value = '';
                        document.getElementById('noteContent').style.height = 'auto';
                        fetchNotes();
                    } else {
                        alert('Failed to add note');
                    }
                }
            } catch (error) {
                console.error(error);
            } finally {
                toggleLoading('addNoteBtn', false);
            }
        });
    }

    // Modal Events
    document.getElementById('closeModal').addEventListener('click', closeEditModal);
    document.getElementById('editNoteForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('editNoteId').value;
        const title = document.getElementById('editNoteTitle').value;
        const content = document.getElementById('editNoteContent').value;
        
        toggleLoading('updateNoteBtn', true);
        
        try {
            const res = await fetch(`${API_BASE}/notes/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({ title, content })
            });
            
            if (!handleUnauthorized(res)) {
                if (res.ok) {
                    closeEditModal();
                    fetchNotes();
                } else {
                    alert('Failed to update note');
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            toggleLoading('updateNoteBtn', false);
        }
    });
}

async function fetchNotes() {
    const grid = document.getElementById('notesGrid');
    
    try {
        const res = await fetch(`${API_BASE}/notes`, {
            headers: getAuthHeaders()
        });
        
        if (handleUnauthorized(res)) return;
        
        if (res.ok) {
            const notes = await res.json();
            // Assuming the newest should be at top
            allNotes = notes.reverse(); 
            
            // Render all notes or filter based on current search input
            const searchInput = document.getElementById('searchInput');
            if(searchInput && searchInput.value) {
                const term = searchInput.value.toLowerCase();
                renderNotes(allNotes.filter(n => 
                    n.title.toLowerCase().includes(term) || 
                    n.content.toLowerCase().includes(term)
                ));
            } else {
                renderNotes(allNotes);
            }
            
            // Try to extract username
            const token = getToken();
            if(token) {
                try {
                    const base64Url = token.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                    }).join(''));
                    const payload = JSON.parse(jsonPayload);
                    if(payload.sub) {
                        document.getElementById('userGreeting').textContent = `@${payload.sub}`;
                    }
                } catch(e) {
                    console.error('Error decoding JWT', e);
                }
            }
        }
    } catch (error) {
        console.error('Error fetching notes:', error);
        grid.innerHTML = `<div class="empty-state">Failed to load notes.</div>`;
    }
}

function renderNotes(notes) {
    const grid = document.getElementById('notesGrid');
    grid.innerHTML = '';
    
    if (!notes || notes.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <ion-icon name="document-text-outline"></ion-icon>
                <p>No notes found.</p>
            </div>
        `;
        return;
    }
    
    notes.forEach(note => {
        const card = document.createElement('div');
        card.className = 'feed-post';
        
        const safeTitle = escapeHTML(note.title);
        const safeContent = escapeHTML(note.content);
        
        card.innerHTML = `
            <div class="post-avatar">
                <ion-icon name="planet"></ion-icon>
            </div>
            <div class="post-content">
                <div class="post-header">
                    <div class="post-title">${safeTitle}</div>
                </div>
                <div class="post-body">${safeContent}</div>
                <div class="post-actions">
                    <button class="action-btn edit" title="Edit" onclick="openEditModal('${note.id}', '${escapeAttr(note.title)}', '${escapeAttr(note.content)}')">
                        <ion-icon name="create-outline"></ion-icon>
                    </button>
                    <button class="action-btn delete" title="Delete" onclick="deleteNote('${note.id}')">
                        <ion-icon name="trash-outline"></ion-icon>
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

async function deleteNote(id) {
    if (!confirm('Delete this note?')) return;
    
    try {
        const res = await fetch(`${API_BASE}/notes/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (!handleUnauthorized(res)) {
            if (res.ok) fetchNotes();
        }
    } catch (error) {}
}

window.openEditModal = (id, title, content) => {
    document.getElementById('editNoteId').value = id;
    document.getElementById('editNoteTitle').value = title;
    document.getElementById('editNoteContent').value = content;
    document.getElementById('editModal').classList.add('active');
};

window.closeEditModal = () => document.getElementById('editModal').classList.remove('active');
window.deleteNote = deleteNote; 

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[tag] || tag)
    );
}

function escapeAttr(str) {
    if (!str) return '';
    return str.replace(/"/g, '&quot;').replace(/'/g, '\\\'');
}

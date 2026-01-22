/**
 * MAHADEWA SAFETY SYSTEM
 * Logic: LocalStorage (No Database), Role Management, CRUD
 */

const DB_USERS = 'mahadewa_users';
const DB_CERTS = 'mahadewa_certs';
const SESSION_KEY = 'mahadewa_session';

// --- 1. INISIALISASI DATA (SEEDING) ---
// Dijalankan sekali saat browser pertama kali dibuka biar gak kosong
function initData() {
    if (!localStorage.getItem(DB_USERS)) {
        const defaultUsers = [
            { name: "Asti Setianingsih", username: "admin", role: "Admin", status: "Aktif" },
            { name: "Budi Santoso", username: "peserta", role: "Peserta", status: "Aktif" },
            { name: "Instruktur Ryan", username: "pengajar", role: "Pengajar", status: "Aktif" }
        ];
        localStorage.setItem(DB_USERS, JSON.stringify(defaultUsers));
        console.log("Database User dibuat.");
    }

    if (!localStorage.getItem(DB_CERTS)) {
        const defaultCerts = [
            { no: "K3-2026-001", name: "Budi Santoso", program: "Ahli K3 Umum", date: "2026-01-20" }
        ];
        localStorage.setItem(DB_CERTS, JSON.stringify(defaultCerts));
        console.log("Database Sertifikat dibuat.");
    }
}
// Jalankan init
initData();


// --- 2. SISTEM LOGIN (LOGIN PAGE) ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const inputUser = document.getElementById('username').value.toLowerCase();
        const inputPass = document.getElementById('password').value;

        // Ambil data dari LocalStorage
        const users = JSON.parse(localStorage.getItem(DB_USERS)) || [];
        
        // Cari user yang cocok (Password diabaikan utk demo)
        const foundUser = users.find(u => u.username === inputUser);

        if (foundUser) {
            // Simpan sesi login
            localStorage.setItem(SESSION_KEY, JSON.stringify(foundUser));
            alert(`Login Berhasil! Selamat datang, ${foundUser.name}`);
            window.location.href = 'dashboard.html';
        } else {
            alert('Username tidak ditemukan! Coba: admin, peserta, atau pengajar');
        }
    });
}


// --- 3. SISTEM DASHBOARD (DASHBOARD PAGE) ---
// Cek apakah halaman ini adalah dashboard
if (window.location.pathname.includes('dashboard.html')) {
    
    // Cek Sesi Login
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session) {
        alert('Anda harus login dulu!');
        window.location.href = 'login.html';
    } else {
        // Tampilkan info user di Sidebar
        // Pastikan di HTML ada elemen dengan id ini, kalau tidak ada, skip biar gak error
        const roleDisplay = document.querySelector('.text-yellow-400.font-bold.tracking-widest'); // Selector ke tulisan ADMIN PANEL
        if(roleDisplay) roleDisplay.innerText = session.role.toUpperCase() + ' PANEL';
        
        setupAccessControl(session.role);
        renderUserTable();     // Gambar tabel user
        renderCertTable();     // Gambar tabel sertifikat
    }
}

// Atur Menu berdasarkan Role (Siapa boleh lihat apa)
function setupAccessControl(role) {
    const menuUsers = document.querySelector("button[onclick=\"showPage('users')\"]").parentElement;
    const menuCerts = document.querySelector("button[onclick=\"showPage('certificates')\"]").parentElement;
    const menuTraining = document.querySelector("button[onclick=\"showPage('training')\"]").parentElement;

    // Reset: Tampilkan semua dulu
    menuUsers.style.display = 'block';
    menuCerts.style.display = 'block';
    menuTraining.style.display = 'block';

    if (role === 'Peserta') {
        // Peserta cuma boleh lihat Dashboard & Jadwal
        menuUsers.style.display = 'none'; // Sembunyikan Menu User
        menuCerts.style.display = 'none'; // Sembunyikan Menu Sertifikat (Nanti diganti "Sertifikat Saya")
        // Default page ke dashboard
        showPage('dashboard');
    } 
    else if (role === 'Pengajar') {
        menuUsers.style.display = 'none'; // Pengajar gak bisa edit user
    }
}

// --- 4. NAVIGASI HALAMAN (SPA) & SIDEBAR ---
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (sidebar.classList.contains('-translate-x-full')) {
        sidebar.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
    } else {
        sidebar.classList.add('-translate-x-full');
        overlay.classList.add('hidden');
    }
}

function showPage(pageId) {
    // Sembunyikan semua section
    document.querySelectorAll('.page-section').forEach(el => el.classList.add('hidden'));
    
    // Munculkan yang dipilih
    const target = document.getElementById('page-' + pageId);
    if(target) target.classList.remove('hidden');

    // Update style tombol menu
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('bg-teal-800', 'text-yellow-400', 'font-bold');
        btn.classList.add('text-gray-300');
    });

    // Highlight tombol yang diklik (Mencari berdasarkan onclick attribute karena kita gak pake ID di button)
    const activeBtn = document.querySelector(`button[onclick="showPage('${pageId}')"]`);
    if(activeBtn) {
        activeBtn.classList.remove('text-gray-300');
        activeBtn.classList.add('bg-teal-800', 'text-yellow-400', 'font-bold');
    }

    // Auto close sidebar di mobile
    if (window.innerWidth < 768) {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar.classList.contains('-translate-x-full')) toggleSidebar();
    }
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
}


// --- 5. MANAJEMEN USER (CRUD) ---
function renderUserTable() {
    const tbody = document.querySelector('#page-users tbody'); 
    // Note: Kita target tbody di dalam section page-users
    if (!tbody) return;

    const users = JSON.parse(localStorage.getItem(DB_USERS)) || [];
    tbody.innerHTML = '';

    users.forEach((user, index) => {
        const row = `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-4 font-bold text-gray-700">${user.name} <br><span class="text-xs font-normal text-gray-400">@${user.username}</span></td>
                <td class="p-4">${getRoleBadge(user.role)}</td>
                <td class="p-4 text-green-600 font-bold text-sm">Aktif</td>
                <td class="p-4">
                    <button onclick="deleteUser(${index})" class="text-red-500 hover:text-red-700 font-bold text-sm">Hapus</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function getRoleBadge(role) {
    if(role === 'Admin') return '<span class="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">ADMIN</span>';
    if(role === 'Pengajar') return '<span class="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-bold">PENGAJAR</span>';
    return '<span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">PESERTA</span>';
}

// Fungsi Tambah User (Dipanggil dari Modal di HTML yang perlu kamu update sedikit nanti)
function saveNewUser() {
    // Kita ambil value dari ID input form modal (Pastikan ID-nya sesuai)
    const name = document.getElementById('newCheckName').value;
    const user = document.getElementById('newCheckUser').value;
    const role = document.getElementById('newCheckRole').value;

    if(!name || !user) return alert("Nama dan Username wajib diisi!");

    const users = JSON.parse(localStorage.getItem(DB_USERS)) || [];
    users.push({ name: name, username: user, role: role, status: "Aktif" });
    
    localStorage.setItem(DB_USERS, JSON.stringify(users));
    
    renderUserTable();
    toggleModal(false); // Tutup modal
    document.getElementById('addUserForm').reset();
    alert("User berhasil disimpan!");
}

function deleteUser(index) {
    if(confirm("Yakin hapus user ini?")) {
        const users = JSON.parse(localStorage.getItem(DB_USERS));
        users.splice(index, 1);
        localStorage.setItem(DB_USERS, JSON.stringify(users));
        renderUserTable();
    }
}

// Helper Modal User
function toggleModal(show) {
    const modal = document.getElementById('userModal');
    if(show) modal.classList.remove('hidden');
    else modal.classList.add('hidden');
}

// Pastikan Form User pake listener ini
const formUser = document.getElementById('addUserForm');
if(formUser) {
    formUser.addEventListener('submit', function(e) {
        e.preventDefault();
        saveNewUser();
    });
}


// --- 6. MANAJEMEN SERTIFIKAT (NEW FEATURE) ---
function renderCertTable() {
    const tbody = document.querySelector('#page-certificates tbody');
    if (!tbody) return;

    const certs = JSON.parse(localStorage.getItem(DB_CERTS)) || [];
    tbody.innerHTML = '';

    certs.forEach(cert => {
        const row = `
            <tr class="border-b hover:bg-gray-50">
                <td class="p-3 font-mono text-teal-700 font-bold">${cert.no}</td>
                <td class="p-3 font-bold text-gray-700">${cert.name}</td>
                <td class="p-3 text-sm">${cert.program}</td>
                <td class="p-3 text-sm text-gray-500">${cert.date}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

// Tambahkan Event Listener ke Tombol "Terbitkan Sertifikat"
// Kita cari tombol di dalam section certificates
const btnCert = document.querySelector('#page-certificates button');
if(btnCert) {
    btnCert.onclick = function() {
        // Ambil data dari inputan di dekat tombol itu
        const inputs = document.querySelectorAll('#page-certificates input, #page-certificates select');
        const name = inputs[0].value;
        const no = inputs[1].value;
        const prog = inputs[2].value;
        const date = inputs[3].value;

        if(!name || !no || !date) return alert("Data sertifikat belum lengkap!");

        const certs = JSON.parse(localStorage.getItem(DB_CERTS)) || [];
        certs.push({ no: no, name: name, program: prog, date: date });
        localStorage.setItem(DB_CERTS, JSON.stringify(certs));

        renderCertTable();
        alert("Sertifikat berhasil diterbitkan!");
        
        // Reset form simple
        inputs[0].value = '';
        inputs[1].value = '';
    };
}
// ... (Kode dashboard yang sebelumnya biarkan saja di atas) ...

// --- LOGIKA NAVBAR HOME (NEW) ---
// Cek apakah kita sedang di halaman Home (ada tombol mobile-menu-btn)
const btnMobileHome = document.getElementById('mobile-menu-btn');
const menuMobileHome = document.getElementById('mobile-menu');

if (btnMobileHome && menuMobileHome) {
    btnMobileHome.addEventListener('click', () => {
        // Toggle class 'open' untuk animasi
        menuMobileHome.classList.toggle('open');
        
        // Ganti icon hamburger jadi silang (X)
        const icon = btnMobileHome.querySelector('i');
        if (menuMobileHome.classList.contains('open')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Otomatis tutup menu kalau link diklik
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            menuMobileHome.classList.remove('open');
            const icon = btnMobileHome.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });
}
// --- LOGIKA MODAL SERVICES (POP-UP) ---
function toggleServiceModal(modalID) {
    const modal = document.getElementById(modalID);
    if (!modal) return;

    if (modal.classList.contains('hidden')) {
        // Buka Modal
        // Tutup modal lain dulu biar gak numpuk
        document.querySelectorAll('.service-modal').forEach(m => m.classList.add('hidden'));
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Matikan scroll background
    } else {
        // Tutup Modal
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto'; // Hidupkan scroll background
    }
}

// Tutup modal kalau tombol ESC ditekan
document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") {
        document.querySelectorAll('.service-modal').forEach(m => {
            m.classList.add('hidden');
        });
        document.body.style.overflow = 'auto';
    }
});
function slideStat(direction) {
    const slider = document.getElementById("stat-slider");
    const scrollAmount = slider.clientWidth * 0.85;

    slider.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth"
    });
}

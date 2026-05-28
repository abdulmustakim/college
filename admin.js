/* =========================
   Tehatta Government ITI Admin JS
   Frontend-only demo with LocalStorage
   ========================= */

const loginScreen = document.getElementById("loginScreen");
const dashboardApp = document.getElementById("dashboardApp");
const loginForm = document.getElementById("loginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const togglePassword = document.getElementById("togglePassword");
const logoutBtn = document.getElementById("logoutBtn");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

// Demo credentials
const DEMO_EMAIL = "admin@tehatta.gov.in";
const DEMO_PASSWORD = "admin123";

function getData(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function isLoggedIn() {
  return localStorage.getItem("tehattaAdminLoggedIn") === "true";
}

function showDashboard() {
  loginScreen.classList.add("hidden");
  dashboardApp.classList.remove("hidden");
  renderAll();
}

function showLogin() {
  loginScreen.classList.remove("hidden");
  dashboardApp.classList.add("hidden");
}

if (isLoggedIn()) {
  showDashboard();
} else {
  showLogin();
}

// Login
loginForm.addEventListener("submit", event => {
  event.preventDefault();

  if (adminEmail.value.trim() === DEMO_EMAIL && adminPassword.value.trim() === DEMO_PASSWORD) {
    localStorage.setItem("tehattaAdminLoggedIn", "true");
    showDashboard();
  } else {
    alert("Invalid demo login. Use admin@tehatta.gov.in and password admin123");
  }
});

// Password toggle
togglePassword.addEventListener("click", () => {
  const isPassword = adminPassword.type === "password";
  adminPassword.type = isPassword ? "text" : "password";
  togglePassword.textContent = isPassword ? "Hide" : "Show";
});

// Logout
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("tehattaAdminLoggedIn");
  showLogin();
});

// Sidebar mobile
sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("show");
});

// Page navigation
menuItems.forEach(item => {
  item.addEventListener("click", () => {
    const page = item.dataset.page;

    menuItems.forEach(btn => btn.classList.remove("active"));
    item.classList.add("active");

    pages.forEach(p => p.classList.remove("active"));
    document.getElementById(page).classList.add("active");

    pageTitle.textContent = item.textContent.replace(/[^\w\s]/gi, "").trim();
    sidebar.classList.remove("show");
  });
});

// Notice management
const noticeForm = document.getElementById("noticeForm");
const noticeAdminList = document.getElementById("noticeAdminList");

noticeForm.addEventListener("submit", event => {
  event.preventDefault();

  const editId = document.getElementById("noticeEditId").value;
  const title = document.getElementById("noticeTitle").value.trim();
  const category = document.getElementById("noticeCategory").value;
  const link = document.getElementById("noticeLink").value.trim();
  const important = document.getElementById("noticeImportant").checked;

  if (!title) {
    alert("Please enter notice title.");
    return;
  }

  let notices = getData("tehattaNotices");

  if (editId) {
    notices = notices.map(n => n.id == editId ? {
      ...n,
      title,
      category,
      link,
      important
    } : n);
  } else {
    notices.unshift({
      id: Date.now(),
      title,
      category,
      link,
      important,
      date: new Date().toLocaleDateString("en-IN")
    });
  }

  setData("tehattaNotices", notices);
  noticeForm.reset();
  document.getElementById("noticeEditId").value = "";
  renderAll();
});

function renderNotices() {
  const notices = getData("tehattaNotices");

  if (!notices.length) {
    noticeAdminList.innerHTML = `<div class="admin-item"><p>No notices added yet.</p></div>`;
    document.getElementById("dashboardNoticeList").innerHTML = `<div class="mini-item"><p>No notices yet.</p></div>`;
    document.getElementById("noticeCount").textContent = "0";
    return;
  }

  document.getElementById("noticeCount").textContent = notices.length;

  noticeAdminList.innerHTML = notices.map(notice => `
    <div class="admin-item">
      <div>
        <h4>${notice.important ? "🔴 " : ""}${notice.title}</h4>
        <p>${notice.category} • ${notice.date}</p>
      </div>
      <div class="admin-actions">
        <button class="icon-btn" onclick="editNotice(${notice.id})">✏️</button>
        <button class="icon-btn delete" onclick="deleteNotice(${notice.id})">🗑️</button>
      </div>
    </div>
  `).join("");

  document.getElementById("dashboardNoticeList").innerHTML = notices.slice(0, 4).map(notice => `
    <div class="mini-item">
      <h4>${notice.title}</h4>
      <p>${notice.category} • ${notice.date}</p>
    </div>
  `).join("");
}

window.editNotice = function(id) {
  const notice = getData("tehattaNotices").find(n => n.id === id);
  if (!notice) return;

  document.getElementById("noticeEditId").value = notice.id;
  document.getElementById("noticeTitle").value = notice.title;
  document.getElementById("noticeCategory").value = notice.category;
  document.getElementById("noticeLink").value = notice.link || "";
  document.getElementById("noticeImportant").checked = notice.important;
};

window.deleteNotice = function(id) {
  if (!confirm("Delete this notice?")) return;
  const notices = getData("tehattaNotices").filter(n => n.id !== id);
  setData("tehattaNotices", notices);
  renderAll();
};

// Result management
const resultForm = document.getElementById("resultForm");
const resultAdminList = document.getElementById("resultAdminList");

resultForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("resultTitle").value.trim();
  const trade = document.getElementById("resultTrade").value;
  const year = document.getElementById("resultYear").value.trim();
  const link = document.getElementById("resultLink").value.trim();

  if (!title) {
    alert("Please enter result title.");
    return;
  }

  const results = getData("tehattaResults");
  results.unshift({
    id: Date.now(),
    title,
    trade,
    year,
    link,
    date: new Date().toLocaleDateString("en-IN")
  });

  setData("tehattaResults", results);
  resultForm.reset();
  renderAll();
});

function renderResults() {
  const results = getData("tehattaResults");
  document.getElementById("resultCount").textContent = results.length;

  if (!results.length) {
    resultAdminList.innerHTML = `<div class="admin-item"><p>No results added yet.</p></div>`;
    return;
  }

  resultAdminList.innerHTML = results.map(result => `
    <div class="admin-item">
      <div>
        <h4>${result.title}</h4>
        <p>${result.trade} • ${result.year || "Year not set"} • ${result.date}</p>
      </div>
      <div class="admin-actions">
        <button class="icon-btn delete" onclick="deleteResult(${result.id})">🗑️</button>
      </div>
    </div>
  `).join("");
}

window.deleteResult = function(id) {
  if (!confirm("Delete this result?")) return;
  const results = getData("tehattaResults").filter(r => r.id !== id);
  setData("tehattaResults", results);
  renderAll();
};

// Gallery management
const galleryForm = document.getElementById("galleryForm");
const galleryAdminList = document.getElementById("galleryAdminList");

galleryForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("galleryTitle").value.trim();
  const category = document.getElementById("galleryCategory").value;
  const image = document.getElementById("galleryImage").value.trim();

  if (!title) {
    alert("Please enter gallery title.");
    return;
  }

  const gallery = getData("tehattaGallery");
  gallery.unshift({
    id: Date.now(),
    title,
    category,
    image,
    date: new Date().toLocaleDateString("en-IN")
  });

  setData("tehattaGallery", gallery);
  galleryForm.reset();
  renderAll();
});

function renderGallery() {
  const gallery = getData("tehattaGallery");
  document.getElementById("galleryCount").textContent = gallery.length;

  if (!gallery.length) {
    galleryAdminList.innerHTML = `<div class="admin-item"><p>No gallery items added yet.</p></div>`;
    return;
  }

  galleryAdminList.innerHTML = gallery.map(item => `
    <div class="admin-item">
      <div>
        <h4>${item.title}</h4>
        <p>${item.category} • ${item.date}</p>
      </div>
      <div class="admin-actions">
        <button class="icon-btn delete" onclick="deleteGallery(${item.id})">🗑️</button>
      </div>
    </div>
  `).join("");
}

window.deleteGallery = function(id) {
  if (!confirm("Delete this gallery item?")) return;
  const gallery = getData("tehattaGallery").filter(g => g.id !== id);
  setData("tehattaGallery", gallery);
  renderAll();
};

// Enquiries from public website
const enquiryAdminList = document.getElementById("enquiryAdminList");
const dashboardEnquiryList = document.getElementById("dashboardEnquiryList");

function renderEnquiries() {
  const enquiries = getData("tehattaEnquiries");
  document.getElementById("enquiryCount").textContent = enquiries.length;

  if (!enquiries.length) {
    enquiryAdminList.innerHTML = `<div class="admin-item"><p>No enquiries submitted yet.</p></div>`;
    dashboardEnquiryList.innerHTML = `<div class="mini-item"><p>No enquiries yet.</p></div>`;
    return;
  }

  enquiryAdminList.innerHTML = enquiries.map(enquiry => `
    <div class="admin-item">
      <div>
        <h4>${enquiry.name} - ${enquiry.trade}</h4>
        <p>${enquiry.phone} • ${enquiry.status} • ${enquiry.date}</p>
        <p>${enquiry.message}</p>
      </div>
      <div class="admin-actions">
        <button class="icon-btn" onclick="markEnquiry(${enquiry.id})">✅</button>
        <button class="icon-btn delete" onclick="deleteEnquiry(${enquiry.id})">🗑️</button>
      </div>
    </div>
  `).join("");

  dashboardEnquiryList.innerHTML = enquiries.slice(0, 4).map(enquiry => `
    <div class="mini-item">
      <h4>${enquiry.name}</h4>
      <p>${enquiry.trade} • ${enquiry.phone}</p>
    </div>
  `).join("");
}

window.markEnquiry = function(id) {
  const enquiries = getData("tehattaEnquiries").map(e => e.id === id ? {...e, status: "Contacted"} : e);
  setData("tehattaEnquiries", enquiries);
  renderAll();
};

window.deleteEnquiry = function(id) {
  if (!confirm("Delete this enquiry?")) return;
  const enquiries = getData("tehattaEnquiries").filter(e => e.id !== id);
  setData("tehattaEnquiries", enquiries);
  renderAll();
};

function seedDemoData() {
  if (!localStorage.getItem("tehattaNotices")) {
    setData("tehattaNotices", [
      { id: 1, title: "Admission enquiry notice for new session", category: "Admission", link: "", important: true, date: "29/05/2026" },
      { id: 2, title: "Internal assessment schedule update", category: "Exam", link: "", important: false, date: "25/05/2026" },
      { id: 3, title: "Apprenticeship registration information", category: "Placement", link: "", important: false, date: "20/05/2026" }
    ]);
  }

  if (!localStorage.getItem("tehattaResults")) {
    setData("tehattaResults", [
      { id: 1, title: "COPA Internal Assessment Result", trade: "COPA", year: "1st Year", link: "", date: "26/05/2026" },
      { id: 2, title: "Electrician Internal Assessment Result", trade: "Electrician", year: "1st Year", link: "", date: "24/05/2026" }
    ]);
  }
}

function renderAll() {
  seedDemoData();
  renderNotices();
  renderResults();
  renderGallery();
  renderEnquiries();
}

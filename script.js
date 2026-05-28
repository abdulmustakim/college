/* =========================
   Tehatta Government ITI Public JS
   ========================= */

const loader = document.getElementById("loader");
const navMenu = document.getElementById("navMenu");
const hamburger = document.getElementById("hamburger");
const themeToggle = document.getElementById("themeToggle");
const backToTop = document.getElementById("backToTop");
const noticePopup = document.getElementById("noticePopup");
const closeNoticePopup = document.getElementById("closeNoticePopup");
const languageToggle = document.getElementById("languageToggle");
const enquiryForm = document.getElementById("enquiryForm");

window.addEventListener("load", () => {
  setTimeout(() => loader.classList.add("hidden"), 500);

  if (!sessionStorage.getItem("itiNoticeSeen")) {
    setTimeout(() => {
      noticePopup.classList.add("show");
      sessionStorage.setItem("itiNoticeSeen", "true");
    }, 900);
  }
});

// Mobile menu
hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("show");
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => navMenu.classList.remove("show"));
});

// Theme
const savedTheme = localStorage.getItem("tehatta-iti-theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("tehatta-iti-theme", isDark ? "dark" : "light");
});

// Close popup
closeNoticePopup.addEventListener("click", () => {
  noticePopup.classList.remove("show");
});

noticePopup.addEventListener("click", event => {
  if (event.target === noticePopup) {
    noticePopup.classList.remove("show");
  }
});

// Reveal animation
const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("show");
  });
}, { threshold: 0.12 });

revealElements.forEach(el => revealObserver.observe(el));

// Active navbar and back-to-top
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
  let current = "";

  sections.forEach(section => {
    const top = section.offsetTop - 130;
    const height = section.offsetHeight;
    if (window.scrollY >= top && window.scrollY < top + height) {
      current = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active");
    }
  });

  if (window.scrollY > 430) {
    backToTop.classList.add("show");
  } else {
    backToTop.classList.remove("show");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Trade filter
const tradeButtons = document.querySelectorAll(".trade-btn");
const tradeCards = document.querySelectorAll(".trade-card");

tradeButtons.forEach(button => {
  button.addEventListener("click", () => {
    tradeButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;

    tradeCards.forEach(card => {
      const categories = card.dataset.category;
      if (filter === "all" || categories.includes(filter)) {
        card.style.display = "block";
        setTimeout(() => {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        }, 30);
      } else {
        card.style.opacity = "0";
        card.style.transform = "translateY(20px)";
        setTimeout(() => {
          card.style.display = "none";
        }, 250);
      }
    });
  });
});

// Language toggle for navbar labels only
let language = "en";
languageToggle.addEventListener("click", () => {
  language = language === "en" ? "bn" : "en";
  languageToggle.textContent = language === "en" ? "বাংলা" : "English";

  document.querySelectorAll("[data-en][data-bn]").forEach(el => {
    el.textContent = el.dataset[language];
  });
});

// Enquiry form saved to localStorage for admin demo
function getEnquiries() {
  return JSON.parse(localStorage.getItem("tehattaEnquiries") || "[]");
}

function setEnquiries(data) {
  localStorage.setItem("tehattaEnquiries", JSON.stringify(data));
}

function validPhone(phone) {
  return /^[0-9+\-\s]{10,15}$/.test(phone.trim());
}

enquiryForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  const phone = document.getElementById("studentPhone").value.trim();
  const trade = document.getElementById("tradeInterest").value;
  const message = document.getElementById("studentMessage").value.trim();

  if (!name || !phone || !message) {
    alert("Please fill all required fields.");
    return;
  }

  if (!validPhone(phone)) {
    alert("Please enter a valid phone number.");
    return;
  }

  const enquiries = getEnquiries();
  enquiries.unshift({
    id: Date.now(),
    name,
    phone,
    trade,
    message,
    status: "Pending",
    date: new Date().toLocaleDateString("en-IN")
  });

  setEnquiries(enquiries);
  alert("Your enquiry has been submitted successfully. Admin can view it in the demo dashboard.");
  enquiryForm.reset();
});

// Load notices from admin localStorage into public list
function loadPublicNotices() {
  const publicNoticeList = document.getElementById("publicNoticeList");
  const notices = JSON.parse(localStorage.getItem("tehattaNotices") || "[]");

  if (!notices.length) return;

  publicNoticeList.innerHTML = notices.slice(0, 5).map(notice => `
    <div class="notice-item ${notice.important ? "important" : ""}">
      <span>${notice.category}</span>
      <div>
        <h4>${notice.title}</h4>
        <p>Published: ${notice.date}</p>
      </div>
      <a href="${notice.link || "#"}" target="_blank">View</a>
    </div>
  `).join("");
}

loadPublicNotices();

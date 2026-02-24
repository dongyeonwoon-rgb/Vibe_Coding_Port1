// Mobile menu
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.getElementById("nav-links");
const navOverlay = document.getElementById("nav-overlay");

function openMenu() {
  navLinks.classList.add("open");
  navOverlay.classList.add("open");
  navOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeMenu() {
  navLinks.classList.remove("open");
  navOverlay.classList.remove("open");
  navOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

menuToggle?.addEventListener("click", () => {
  navLinks.classList.contains("open") ? closeMenu() : openMenu();
});

navOverlay?.addEventListener("click", closeMenu);

// Close menu when link is clicked (mobile)
navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

// Brand tabs
document.querySelectorAll(".brand-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".brand-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
  });
});

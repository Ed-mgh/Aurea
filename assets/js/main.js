const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#navMenu");
const navLinks = document.querySelectorAll("#navMenu a");
const productScene = document.querySelector("#productScene");
const year = document.querySelector("#year");

if (year) {
  year.textContent = new Date().getFullYear();
}

function updateHeader() {
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 16);
  }

  if (progress) {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const pct = scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0;
    progress.style.width = `${pct}%`;
  }
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    menuToggle.innerHTML = isOpen
      ? '<svg class="icon"><use href="#i-close"></use></svg>'
      : '<svg class="icon"><use href="#i-menu"></use></svg>';
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      document.body.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menú");
      menuToggle.innerHTML = '<svg class="icon"><use href="#i-menu"></use></svg>';
    });
  });
}

/* Animaciones al aparecer en pantalla */
const reveals = document.querySelectorAll(".reveal");

reveals.forEach((el) => {
  const delay = Number(el.dataset.delay || 0);
  el.style.setProperty("--delay", `${delay}ms`);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("visible"));
}

/* Movimiento 3D sutil del producto en escritorio */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)");

if (productScene && !reduceMotion.matches && !coarsePointer.matches) {
  const visual = productScene.closest(".hero-visual");

  if (visual) {
    visual.addEventListener("mousemove", (event) => {
      const rect = visual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      productScene.style.transform =
        `rotateY(${x * 7}deg) rotateX(${y * -6}deg) translateZ(0)`;
    });

    visual.addEventListener("mouseleave", () => {
      productScene.style.transform = "";
    });
  }
}

/* Cierra el menú con Escape */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navMenu && navMenu.classList.contains("open")) {
    navMenu.classList.remove("open");
    document.body.classList.remove("menu-open");

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menú");
      menuToggle.innerHTML = '<svg class="icon"><use href="#i-menu"></use></svg>';
    }
  }
});

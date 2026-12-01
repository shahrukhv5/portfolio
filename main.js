const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Nav border once the page scrolls
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Screenshot lightbox
const lightbox = document.createElement("div");
lightbox.className = "lightbox";
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-label", "Screenshot preview");
lightbox.innerHTML = '<button aria-label="Close">✕</button><img alt="">';
document.body.appendChild(lightbox);
const lbImg = lightbox.querySelector("img");
const closeLightbox = () => lightbox.classList.remove("open");
document.querySelectorAll(".device img").forEach((img) =>
  img.addEventListener("click", () => {
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lightbox.classList.add("open");
  })
);
lightbox.addEventListener("click", closeLightbox);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeLightbox());

// Cursor (mouse only)
const cursor = document.querySelector(".cursor");
if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
  window.addEventListener("mousemove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });
  document.querySelectorAll("a, button, .project-visual").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("big"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
  });
}

// Animations. If the CDN scripts fail to load, the page still shows everything.
if (window.gsap && window.ScrollTrigger && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const target = document.querySelector(a.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -70 });
      })
    );
  }

  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
  intro
    .from(".hero-title .word", { yPercent: 110, duration: 1.2, stagger: 0.12 })
    .from(".reveal-hero", { y: 24, opacity: 0, duration: 0.8, stagger: 0.07 }, "-=0.7")
    .from(".nav", { y: -20, opacity: 0, duration: 0.6 }, "-=0.9");

  document.querySelectorAll(".count").forEach((el) => {
    const to = Number(el.dataset.to);
    const obj = { v: 0 };
    intro.to(obj, {
      v: to,
      duration: 1.4,
      ease: "power2.out",
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    }, 0.6);
  });

  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  gsap.utils.toArray(".project-visual .device").forEach((el) => {
    gsap.fromTo(el, { yPercent: 4 }, {
      yPercent: -4,
      ease: "none",
      scrollTrigger: { trigger: el.closest(".project"), scrub: true },
    });
  });
}

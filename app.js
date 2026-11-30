const root = document.documentElement;
const header = document.querySelector(".site-header");
const navigation = document.querySelector(".site-nav");
const menu = document.querySelector(".menu-toggle");
const navLinks = [...navigation.querySelectorAll("a")];
const navSections = navLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
const mobileMenu = matchMedia("(max-width: 850px)");
function syncMenu() {
  menu.hidden = !mobileMenu.matches;
  setMenu(false);
}
mobileMenu.addEventListener("change", syncMenu);
syncMenu();
root.classList.add("js");

const language = document.querySelector("#site-language");
const coverVideo = document.querySelector("#cover-video");
const localeStorageKey = "tada-product-locale";
const translatableFields = ["text", "aria-label", "alt", "content", "data-title"].flatMap(attribute => {
  const marker = attribute === "text" ? "data-i18n" : "data-i18n-" + attribute;
  return [...document.querySelectorAll("[" + marker + "]")].map(element => ({
    element,
    attribute,
    key: element.getAttribute(marker),
    original: attribute === "text" ? element.textContent : element.getAttribute(attribute)
  }));
});
const localizedMedia = ["src", "href", "poster"].flatMap(attribute => {
  const marker = "data-english-" + attribute;
  return [...document.querySelectorAll("[" + marker + "]")].map(element => {
    const target = attribute === "poster" && element.matches("a") ? "data-poster" : attribute;
    return { element, attribute: target, chinese: element.getAttribute(target), english: element.getAttribute(marker) };
  });
});

function applyLocale(locale) {
  const english = locale === "en";
  root.lang = locale;
  language.value = locale;
  translatableFields.forEach(({ element, attribute, key, original }) => {
    const translation = (english ? productTranslations[key] : undefined) ?? original;
    if (attribute === "text") element.textContent = translation;
    else element.setAttribute(attribute, translation);
  });

  const changedVideos = new Set();
  localizedMedia.forEach(({ element, attribute, chinese, english: translated }) => {
    const value = english ? translated : chinese;
    if (element.getAttribute(attribute) === value) return;
    element.setAttribute(attribute, value);
    if (attribute === "src" && element.matches("video")) changedVideos.add(element);
  });
  changedVideos.forEach(video => video.load());
}

let savedLocale;
try {
  savedLocale = localStorage.getItem(localeStorageKey);
} catch {
  // Local file privacy settings can disable storage.
}
applyLocale(savedLocale === "en" || savedLocale === "ja" ? "en" : "zh-CN");
language.closest(".language-switch").hidden = false;
language.addEventListener("change", () => {
  applyLocale(language.value);
  try {
    localStorage.setItem(localeStorageKey, language.value);
  } catch {
    // The selected language still applies to the current page.
  }
  syncInlineVideos();
  syncNavigation();
});

let navPending = false;
function syncNavigation() {
  if (navPending) return;
  navPending = true;
  requestAnimationFrame(() => {
    const readingLine = header.offsetHeight + 85;
    const active = navSections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    navPending = false;
  });
}
window.addEventListener("scroll", syncNavigation, { passive: true });
window.addEventListener("resize", syncNavigation);
window.addEventListener("load", syncNavigation);
syncNavigation();

const preview = document.querySelector("#media-preview");
const previewTitle = document.querySelector("#preview-title");
const previewImage = preview.querySelector("img");
const previewVideo = preview.querySelector("video");
const inlineVideos = [...document.querySelectorAll("video[data-loop]")];
const visibleVideos = new Set();
let previewOpener;

function playVideo(video) {
  video.play().catch(() => {
    // Playback can be interrupted when a video scrolls away. Controls remain available.
  });
}

function playMuted(video) {
  video.muted = true;
  playVideo(video);
}

function syncInlineVideos() {
  inlineVideos.forEach(video => {
    if (!visibleVideos.has(video) || document.hidden || preview.open) {
      video.pause();
    } else if (video === coverVideo) {
      playVideo(video);
    } else {
      playMuted(video);
    }
  });
}

const videoObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, intersectionRatio }) => {
    if (intersectionRatio >= .24) visibleVideos.add(target);
    else visibleVideos.delete(target);
  });
  syncInlineVideos();
}, { threshold: .24, rootMargin: "-55px 0px 0px" });
inlineVideos.forEach(video => videoObserver.observe(video));

document.addEventListener("visibilitychange", () => {
  syncInlineVideos();
  if (document.hidden) previewVideo.pause();
  else if (preview.open && !previewVideo.hidden) playMuted(previewVideo);
});

document.addEventListener("click", event => {
  const link = event.target.closest("a[data-preview]");
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || typeof preview.showModal !== "function") return;
  event.preventDefault();
  previewOpener = link;
  const { title, poster, preview: kind } = link.dataset;
  previewTitle.textContent = title;
  previewImage.hidden = kind !== "image";
  previewVideo.hidden = kind !== "video";

  if (kind === "image") {
    previewImage.src = link.href;
    previewImage.alt = link.querySelector("img").alt;
  } else {
    previewVideo.src = link.href;
    previewVideo.poster = poster;
    previewVideo.setAttribute("aria-label", title);
  }
  preview.showModal();
  syncInlineVideos();
  if (kind === "video") playMuted(previewVideo);
});

preview.addEventListener("click", event => {
  if (event.target !== preview) return;
  const bounds = preview.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
    preview.close();
  }
});
preview.addEventListener("close", () => {
  previewVideo.pause();
  previewVideo.removeAttribute("src");
  previewVideo.load();
  previewImage.removeAttribute("src");
  syncInlineVideos();
  previewOpener?.focus({ preventScroll: true });
});


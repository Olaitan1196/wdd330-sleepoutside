// wrapper for querySelector...returns matching element
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}
// or a more concise version if you are into that sort of thing:
// export const qs = (selector, parent = document) => parent.querySelector(selector);

// retrieve data from localstorage
export function getLocalStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}
// save data to local storage
export function setLocalStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
// get a parameter from the URL query string
export function getParam(param) {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  return urlParams.get(param);
}

// hang a list of items on the page using a template function
export function renderListWithTemplate(
  templateFn,
  parentElement,
  list,
  position = "afterbegin",
  clear = false
) {
  if (clear) {
    parentElement.innerHTML = "";
  }
  const htmlStrings = list.map(templateFn);
  parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}

// set a listener for both touchend and click
export function setClick(selector, callback) {
  qs(selector).addEventListener("touchend", (event) => {
    event.preventDefault();
    callback();
  });
  qs(selector).addEventListener("click", callback);
}

// put ONE template (not a list) inside a parent element
export function renderWithTemplate(template, parentElement, data, callback) {
  parentElement.innerHTML = template;

  // only run the callback if one was given
  if (callback) {
    callback(data);
  }
}

// go and fetch an html file, and bring back its text
export async function loadTemplate(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Could not load template: ${path}`);
  }

  return await response.text();
}

// fix the links and the logo so they work on GitHub Pages too
function fixHeaderLinks(header) {
  const base = import.meta.env.BASE_URL;

  const logo = header.querySelector("[data-asset]");
  const homeLink = header.querySelector("[data-nav='home']");
  const cartLink = header.querySelector("[data-nav='cart']");

  if (logo) {
    logo.src = `${base}${logo.dataset.asset}`;
  }
  if (homeLink) {
    homeLink.href = `${base}index.html`;
  }
  if (cartLink) {
    cartLink.href = `${base}cart/index.html`;
  }
}

// load the header and footer into any page that has the two empty shells
export async function loadHeaderFooter() {
  const base = import.meta.env.BASE_URL;

  const headerTemplate = await loadTemplate(`${base}partials/header.html`);
  const footerTemplate = await loadTemplate(`${base}partials/footer.html`);

  const headerElement = qs("#main-header");
  const footerElement = qs("#main-footer");

  renderWithTemplate(
    headerTemplate,
    headerElement,
    headerElement,
    fixHeaderLinks
  );
  renderWithTemplate(footerTemplate, footerElement);
}

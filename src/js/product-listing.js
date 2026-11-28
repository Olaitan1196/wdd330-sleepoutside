import ExternalServices from "./ExternalServices.mjs";
import ProductList from "./ProductList.mjs";
import { qs, getParam, loadHeaderFooter } from "./utils.mjs";

// which sign was tapped? (tents is the fallback if the page is opened directly)
const category = getParam("category") || "tents";

// turn "sleeping-bags" into "Sleeping Bags"
const categoryName = category
  .split("-")
  .map((word) => word[0].toUpperCase() + word.slice(1))
  .join(" ");

qs(".products h2").textContent = `Top Products: ${categoryName}`;

const dataSource = new ExternalServices();
const listElement = qs(".product-list");
const myList = new ProductList(category, dataSource, listElement);
myList.init();

loadHeaderFooter();

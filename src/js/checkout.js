import { loadHeaderFooter } from "./utils.mjs";
import CheckoutProcess from "./CheckoutProcess.mjs";

loadHeaderFooter();

const myCheckout = new CheckoutProcess("so-cart", ".order-summary");
myCheckout.init();

// when the user leaves the zip field, calculate tax, shipping and the total
document
  .querySelector("#zip")
  .addEventListener("blur", myCheckout.calculateOrderTotal.bind(myCheckout));
// when the form is submitted, build the order and send it to the server
document
  .querySelector("#checkout-form")
  .addEventListener("submit", (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    myCheckout.checkout(e.target);
  });
import { getLocalStorage, alertMessage } from "./utils.mjs";
import ExternalServices from "./ExternalServices.mjs"; // NEW

const services = new ExternalServices(); // NEW

// NEW: turns the form's inputs into { fname: "...", lname: "...", ... }
// The keys come from each input's name="" attribute.
function formDataToJSON(formElement) {
  const formData = new FormData(formElement);
  const converted = {};
  formData.forEach((value, key) => {
    converted[key] = value;
  });
  return converted;
}

// NEW: reduces each cart item to the four fields the server expects
function packageItems(items) {
  return items.map((item) => ({
    id: item.Id,
    name: item.Name,
    price: item.FinalPrice,
    quantity: item.quantity || 1,
  }));
}

export default class CheckoutProcess {
  constructor(key, outputSelector) {
    this.key = key; // the localStorage key, "so-cart"
    this.outputSelector = outputSelector; // where the summary lives, ".order-summary"
    this.list = [];
    this.itemTotal = 0;
    this.itemCount = 0;
    this.shipping = 0;
    this.tax = 0;
    this.orderTotal = 0;
  }

  // runs when the page loads: get the cart, then show the subtotal
  init() {
    this.list = getLocalStorage(this.key) || [];
    this.calculateItemSummary();
  }

  // adds up the price of every item (price x quantity) and displays it
  calculateItemSummary() {
    this.itemCount = this.list.reduce(
      (count, item) => count + (item.quantity || 1),
      0
    );

    this.itemTotal = this.list.reduce(
      (sum, item) => sum + item.FinalPrice * (item.quantity || 1),
      0
    );

    const countElement = document.querySelector(
      `${this.outputSelector} #num-items`
    );
    const totalElement = document.querySelector(
      `${this.outputSelector} #cartTotal`
    );

    countElement.innerText = this.itemCount;
    totalElement.innerText = `$${this.itemTotal.toFixed(2)}`;
  }

  // runs after the zip code is entered: works out shipping, tax and the total
  calculateOrderTotal() {
    this.shipping = this.itemCount > 0 ? 10 + (this.itemCount - 1) * 2 : 0;
    this.tax = this.itemTotal * 0.06;
    this.orderTotal = this.itemTotal + this.shipping + this.tax;

    this.displayOrderTotals();
  }

  // writes shipping, tax and total into the Order Summary
  displayOrderTotals() {
    const shippingElement = document.querySelector(
      `${this.outputSelector} #shipping`
    );
    const taxElement = document.querySelector(`${this.outputSelector} #tax`);
    const orderTotalElement = document.querySelector(
      `${this.outputSelector} #orderTotal`
    );

    shippingElement.innerText = `$${this.shipping.toFixed(2)}`;
    taxElement.innerText = `$${this.tax.toFixed(2)}`;
    orderTotalElement.innerText = `$${this.orderTotal.toFixed(2)}`;
  }

  // builds the order object and sends it to the server
  async checkout(form) {
    // make sure the totals are current, even if the zip field never lost focus
    this.calculateOrderTotal();

    const order = formDataToJSON(form);
    order.orderDate = new Date().toISOString();
    order.orderTotal = this.orderTotal.toFixed(2);
    order.tax = this.tax.toFixed(2);
    order.shipping = this.shipping;
    order.items = packageItems(this.list);

    try {
      const response = await services.checkout(order);
      console.log("Server response:", response);

      // the order worked: empty the cart, then go to the success page
      localStorage.removeItem(this.key);
      window.location.href = `${import.meta.env.BASE_URL}checkout/success.html`;
    } catch (err) {
      console.log("Checkout failed:", err.message);

      // the server sends an object like { cardNumber: "Invalid Card Number" }
      // so show each of its messages. Anything else (e.g. no network) gets a general message.
      const details =
        err.message && typeof err.message === "object"
          ? Object.values(err.message).join(". ")
          : "Something went wrong. Please try again.";

      alertMessage(details);
    }
  }
}
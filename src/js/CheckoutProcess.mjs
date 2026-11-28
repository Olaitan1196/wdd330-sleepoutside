import { getLocalStorage } from "./utils.mjs";

export default class CheckoutProcess {
  constructor(key, outputSelector) {
    this.key = key; // the localStorage key, "so-cart"
    this.outputSelector = outputSelector; // where the summary lives, ".order-summary"
    this.list = [];
    this.itemTotal = 0;
    this.itemCount = 0;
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
}
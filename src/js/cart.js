import {
  getLocalStorage,
  setLocalStorage,
  loadHeaderFooter,
} from "./utils.mjs";
import ShoppingCart from "./ShoppingCart.mjs";

const cart = new ShoppingCart(
  "so-cart",
  document.querySelector(".product-list")
);

function renderCartContents() {
  const cartItems = getLocalStorage("so-cart") || [];

  if (cartItems.length > 0) {
    let total = 0;
    cartItems.forEach((item) => {
      total += item.FinalPrice * (item.quantity || 1);
    });
    document.querySelector(".cart-total").textContent =
      `Total: $${total.toFixed(2)}`;
    document.querySelector(".cart-footer").classList.remove("hide");
  }
  cart.init();
}


renderCartContents();

loadHeaderFooter();

document.querySelector(".product-list").addEventListener("click", (e) => {
  if (e.target.classList.contains("remove")) {
    const cItems = getLocalStorage("so-cart") || [];

    const filteredItems = cItems.filter((item) => item.Id !== e.target.id);

    setLocalStorage("so-cart", filteredItems);
    renderCartContents();
  }
});

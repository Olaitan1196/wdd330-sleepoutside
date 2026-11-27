import { getLocalStorage, renderListWithTemplate } from "./utils.mjs";

// the template for ONE cart item
function cartItemTemplate(item) {
  const newItem = `<li class='cart-card divider'>
  <a href='#' class='cart-card__image'>
    <img
      src='${item.Images?.PrimaryMedium || item.Image}'
      alt='${item.Name}'
    />
  </a>
  <a href='#'>
    <h2 class='card__name'>${item.Name}</h2>
  </a>
  <p class='cart-card__color'>${item.Colors[0].ColorName}</p>
  <p class='cart-card__quantity'>qty: ${item.quantity || 1}</p>
  <p class='cart-card__price'>$${item.FinalPrice}</p>
  <span id='${item.Id}' class='remove'>X</span>
  </li>`;

  return newItem;
}

export default class ShoppingCart {
  constructor(key, listElement) {
    this.key = key;
    this.listElement = listElement;
  }

  // read the cart from localStorage and draw it
  init() {
    const cartItems = getLocalStorage(this.key) || [];
    this.renderList(cartItems);
  }

  // the last two values: "afterbegin" is where to put it, true means wipe the old list first
  renderList(list) {
    renderListWithTemplate(
      cartItemTemplate,
      this.listElement,
      list,
      "afterbegin",
      true
    );
  }
}

import { updateCartIconByItemTypes } from "../js/script.js";
import { addSP } from "../js/cart.js";
import myLib from "../js/myLib.js";

async function fetchAndRenderProducts() {
  try {
    const res = await fetch("http://localhost:3000/products");
    const updatedData = await res.json();
    localStorage.setItem("DANHSACHSP", JSON.stringify(updatedData));
    renderItems(updatedData);
    attachAddToCartEvents();
  } catch (err) {
    console.error("Không thể tải sản phẩm từ server:", err);
  }
}

fetchAndRenderProducts();

document.addEventListener("DOMContentLoaded", updateCartIconByItemTypes);
window.addEventListener("storage", updateCartIconByItemTypes);

export const renderItems = (data) => {
  const container = document.querySelector(".product-grid");
  const html = data.map(
    (item) =>
      `
   <div class="shop-item card shadow object-fit" key="${item.id}">
          <img class="avatar-item card-img-top object-fit-cover" src="${item.avatar}" alt="${item.name}" width="280px" height="198px">
          <button class="btn-add border-0" data-id="${item.id}" data-buyQuantity="${item.buyQuantity}">
            <img src="https://openui.fly.dev/openui/cart.svg?text=🛒" alt="Add to cart" width="16px">
          </button>
          <div class="content">
            <h6 class="name-item">${item.name}</h6>
            <div class="d-flex">
              <p class="price mb-0">$${item.price}</p>
              <p class="quantity mb-0">Quantity: ${item.totalQuantity}</p>
            </div>
          </div>
        </div>
    `
  );
  container.innerHTML = html.join("");
};

// Hàm gán lại sự kiện cho nút "Add to cart"
function attachAddToCartEvents() {
  const container = document.querySelector(".product-grid");
  if (!container) return;
  const addButtons = container.querySelectorAll(".btn-add");
  let cart = myLib.getCart();

  addButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-id");
      const data = JSON.parse(localStorage.getItem("DANHSACHSP")) || [];
      const item = data.find((sp) => sp.id == id);
      if (!item) return;

      const avatar = item.avatar;
      const name = item.name;
      const price = item.price;
      const totalQuantity = item.totalQuantity;
      let buyQuantity = 1;
      const cartItem = cart.find((c) => c.idSP === id);
      const currentBuyQuantity = cartItem ? cartItem.buyQuantity : 0;
      if (currentBuyQuantity + 1 > item.totalQuantity) {
        Toastify({
          text: "Bạn đã thêm quá số lượng sản phẩm trong kho!",
          duration: 1000,
          style: { background: "#f44336" },
        }).showToast();
        return;
      }
      if (totalQuantity === 0) {
        Toastify({
          text: "Sản phẩm này đã hết hàng!",
          duration: 2000,
          style: { background: "#f44336" },
        }).showToast();
      } else {
        addSP(cart, id, buyQuantity, name, avatar, price, totalQuantity);
        cart = myLib.getCart();
      }
    });
  });
}

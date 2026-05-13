import {
  getTotalBuyQuantity,
  updateCartIconByItemTypes,
} from "../js/script.js";

import myLib from "../js/myLib.js";

document.addEventListener("DOMContentLoaded", () => {
  const container = document.querySelector(".product-grid");
  const addButtons = container.querySelectorAll(".btn-add");

  let cart = myLib.getCart();

  getTotalBuyQuantity(cart, "buyQuantity");

  addButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.getAttribute("data-id");
      const data = myLib.getTotalItems();

      data.forEach((item) => {
        if (Number(id) === item.id) {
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
              style: {
                background: "#f44336",
              },
            }).showToast();
          } else {
            addSP(cart, id, buyQuantity, name, avatar, price, totalQuantity);

            cart = myLib.getCart();
            getTotalBuyQuantity(cart, "buyQuantity");
          }
        }
      });
    });
  });
});

// Lắng nghe sự kiện storage để cập nhật lại số lượng sản phẩm khi giỏ hàng thay đổi từ trang khác
window.addEventListener("storage", () => {
  let cart = myLib.getCart();
  getTotalBuyQuantity(cart, "buyQuantity");
});

export const addSP = (
  cart,
  idSP,
  buyQuantity,
  name,
  avatar,
  price,
  totalQuantity
) => {
  const itemIndex = cart.findIndex((item) => item.idSP === idSP);

  if (itemIndex === -1) {
    // Sản phẩm chưa có trong giỏ, thêm mới
    cart.push({ idSP, buyQuantity, name, avatar, price, totalQuantity });
    myLib.saveCart(cart);
    updateCartIconByItemTypes(cart, "buyQuantity");
    Toastify({
      text: "Sản phẩm đã được thêm vào giỏ hàng!",
      duration: 1000,
      style: {
        background: "#4caf50",
      },
    }).showToast();
  } else {
    // Sản phẩm đã có, tăng buyQuantity nếu chưa vượt quá tồn kho
    if (cart[itemIndex].buyQuantity + 1 > totalQuantity) {
      Toastify({
        text: "Bạn đã thêm quá số lượng sản phẩm trong kho!",
        duration: 1000,
        style: { background: "#f44336" },
      }).showToast();
      return;
    }
    cart[itemIndex].buyQuantity += 1;
    myLib.saveCart(cart);
    updateCartIconByItemTypes(cart, "buyQuantity");
    Toastify({
      text: "Đã tăng số lượng sản phẩm trong giỏ hàng!",
      duration: 1000,
      style: {
        background: "#ffc107",
        color: "#000",
      },
    }).showToast();
  }
};

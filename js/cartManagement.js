import myLib from "../js/myLib.js";
import {
  getTotalBuyQuantity,
  renderTotalQuantity,
  calculateTotals,
} from "../js/script.js";

document.addEventListener("DOMContentLoaded", () => {
  renderCart(myLib.getCart());
});

const renderCart = (cart) => {
  const cartItems = document.querySelector(".cart-items");
  const emptyCartElement = document.querySelector(".empty-cart");
  const shoppingCartElement = document.querySelector(".shopping-cart");

  if (!cartItems || !emptyCartElement || !shoppingCartElement) {
    console.error("One or more required elements are not found in the DOM.");
    return;
  }

  if (cart.length === 0) {
    emptyCartElement.style.display = "block";
    shoppingCartElement.style.display = "none";
  } else {
    emptyCartElement.style.display = "none";
    shoppingCartElement.style.display = "block";
  }

  cartItems.innerHTML = "";
  renderTotalQuantity(getTotalBuyQuantity(cart, "buyQuantity"));
  calculateTotals(cart);

  cart.forEach((item) => {
    const cartRow = document.createElement("tr");
    const cartUI = `
            <td class="d-flex">
                <img src="${item.avatar || "/L0-JS/img/emptyCart.png"}" alt="${
      item.name
    }" width="60px" class="m-2 bg-body-secondary p-1 object-fit-cover">
                <div class="mt-2">
                    <p class="cart-item-name text-capitalize fw-bold">${
                      item.name
                    }</p>
                    <p class="cart-quantity text-start">Quantity: ${
                      item.totalQuantity
                    }</p>
                </div>
            </td>
            <td>
                <button class="btn-decrease btn fs-2 mb-2" data-id="${
                  item.id || item.idSP
                }" style="outline: none!important; box-shadow: none!important">-</button>
                  <span style="width: 10px; display: inline-block">${
                    item.buyQuantity
                  }</span>
                <button class="btn-increase btn fs-3 mb-2" data-id="${
                  item.id || item.idSP
                }">+</button>
            </td>
            <td>$ ${item.price}</td>
            <td><span style="width: 100px; display: inline-block">$ ${(
              item.price * item.buyQuantity
            ).toFixed(2)}</span></td>
            <td>
              <button 
                  class="btn-delete btn btn-outline-danger rounded-circle d-flex justify-content-center align-items-center m-auto"
                  style = "width: 30px; height: 30px"
                  data-bs-toggle="modal" data-bs-target="#deleteConfirmationModal"
                  data-id="${item.id || item.idSP}"
              >
                &times;
              </button>
            </td>
                `;
    cartRow.innerHTML = cartUI;
    cartItems.append(cartRow);
  });

  const decreaseButtons = cartItems.querySelectorAll(".btn-decrease");
  decreaseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idSP = btn.getAttribute("data-id");
      updateQuantity(cart, idSP, -1);
    });
  });

  const increaseButtons = cartItems.querySelectorAll(".btn-increase");
  increaseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idSP = btn.getAttribute("data-id");
      updateQuantity(cart, idSP, 1);
    });
  });

  const deleteButtons = cartItems.querySelectorAll(".btn-delete");
  const confirmDeleteButton = document.querySelector("#confirmDeleteBtn");

  deleteButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idSP = btn.getAttribute("data-id");
      confirmDeleteButton.addEventListener("click", () => {
        if (idSP) {
          removeItem(cart, idSP);
          const deleteModal = bootstrap.Modal.getInstance(
            document.getElementById("deleteConfirmationModal")
          );
          deleteModal.hide();
        }
      });
    });
  });
};

const updateQuantity = (cart, id, change) => {
  cart.map((item) => {
    if (item.id === id || item.idSP === id) {
      item.buyQuantity += change;
      if (item.buyQuantity < 1) {
        const deleteModal = new bootstrap.Modal(
          document.getElementById("deleteConfirmationModal")
        );
        deleteModal.show();
        item.buyQuantity = 1;
      } else if (item.buyQuantity > item.totalQuantity) {
        Toastify({
          text: "Bạn đã thêm quá số lượng sản phẩm trong kho!",
          duration: 5000,
          style: {
            background: "#ffc107",
            color: "#000",
          },
        }).showToast();

        item.buyQuantity = item.totalQuantity;
      }
      document
        .querySelector("#confirmDeleteBtn")
        .addEventListener("click", () => {
          if (id) {
            removeItem(cart, id);
            const deleteModal = bootstrap.Modal.getInstance(
              document.getElementById("deleteConfirmationModal")
            );
            deleteModal.hide();
          }
        });
    }
    return item;
  });

  myLib.saveCart(cart);
  getTotalBuyQuantity(cart, "buyQuantity");
  renderCart(cart);
};

export const updateTotalQuantity = async (cart) => {
  const savedData = myLib.getTotalItems();
  cart.map((item) => {
    if (item.buyQuantity > 0) {
      item.totalQuantity -= item.buyQuantity;
      const product = savedData.find((p) => p.id == item.idSP);
      if (!product) {
        console.error(`Product not found for idSP: ${item.idSP}`);
      } else {
        product.totalQuantity -= item.buyQuantity;
        myLib.saveDataToStorage(
          keyLocalStorageListSP,
          JSON.stringify(savedData)
        );
      }
    }
    return item;
  });
  myLib.saveCart(cart);
  renderCart(cart);
};

const removeItem = (cart, idSP) => {
  cart = cart.filter((item) => item.id !== idSP && item.idSP !== idSP);
  myLib.saveCart(cart);
  renderCart(cart);
};

export function removeCartItem(productId) {
  let cartItems = myLib.getCart() || [];
  cartItems = cartItems.filter(
    (item) => item.id !== productId && item.idSP !== productId
  );
  myLib.saveCart(cartItems);
  displayCartItems();
}

const isCartPage = () => {
  return document.querySelector(".cart-items") !== null;
};

document.addEventListener("DOMContentLoaded", () => {
  if (isCartPage()) {
    const cart = myLib.getCart() || [];
    renderCart(cart);
  }
});

const clearCart = () => {
  myLib.saveCart([]);
  renderCart([]);
};

export { clearCart };

window.addEventListener("storage", () => {
  if (isCartPage()) {
    const cart = myLib.getCart();
    renderCart(cart);
  }
});

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    window.location.reload();
  }
});

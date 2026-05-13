import myLib from "../js/myLib.js";
import { clearCart, updateTotalQuantity } from "../js/cartManagement.js";

export const calculateTotals = (cart) => {
  const totalQuantity = cart.reduce((acc, item) => {
    const priceItem = item.price;
    const totalPriceItem = priceItem * item.buyQuantity;
    return acc + totalPriceItem;
  }, 0);
  const total = document.querySelector(".total-money");
  total.innerHTML = `Total Money: $${totalQuantity}`;
  return totalQuantity;
};

const randomIdGenerator = () => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;

  return (length) => {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  };
};

export const createRandomId = randomIdGenerator();
export const getTotalBuyQuantity = (cart, prop) => {
  const quantity = myLib.getTotal(cart, prop);
  return quantity;
};
export const updateCartIconByItemTypes = () => {
  const cart = myLib.getCart();
  const cartCount = document.querySelector(".quantity");
  cartCount.innerHTML = cart.length > 0 ? `${cart.length}` : "";
};

export const renderTotalQuantity = (quantity) => {
  const buyQuantity = document.querySelector(".buy-quantity");
  buyQuantity.innerHTML = `Total quantity: ${quantity}`;
};

export const getCurrentDate = () => {
  /*const date = new Date();
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;*/
  const today = new Date();
  return `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
};

const updateProductQuantities = async (cartItems) => {
  try {
    for (let cartItem of cartItems) {
      // Lấy sản phẩm hiện tại từ server
      const res = await fetch(
        `http://localhost:3000/products/${cartItem.idSP}`
      );
      if (!res.ok) continue;
      const product = await res.json();
      // Trừ số lượng
      const updatedQuantity = product.totalQuantity - cartItem.buyQuantity;
      // Gửi PATCH lên server
      await fetch(`http://localhost:3000/products/${cartItem.idSP}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalQuantity: updatedQuantity }),
      });
    }
  } catch (error) {
    console.error("Lỗi khi cập nhật số lượng sản phẩm:", error);
  }
};
(async function () {
  "use strict";
  const forms = document.querySelectorAll(".needs-validation");
  const phoneInput = document.getElementById("phone");
  const requiredPhone = document.getElementById("requiredPhone");
  const validPhone = document.getElementById("validPhone");

  let isSubmitted = false;
  let validOrder = true;

  const handleSubmit = async (e, form) => {
    isSubmitted = true;
    const phoneNumber = phoneInput.value.trim();

    if (!validatePhone(phoneNumber)) {
      e.preventDefault();
      validOrder = false;
    } else {
      validOrder = true;
    }
    phoneInput.addEventListener("input", () => {
      if (isSubmitted) {
        const phoneNumber = phoneInput.value.trim();
        validatePhone(phoneNumber);
      }
    });

    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add("was-validated");
      return null;
    }

    const lastName = document.getElementById("lastName").value;
    const firstName = document.getElementById("firstName").value;
    const phone = document.getElementById("phone").value;
    const houseNum = document.getElementById("houseNum").value;
    const wardId = document.getElementById("ward").value;
    const districtId = document.getElementById("district").value;
    const provinceId = document.getElementById("province").value;
    const message = document.getElementById("message").value;

    const provinceData = await myLib.getProvinceData();
    const province = provinceData.find(
      (p) => String(p.code) === String(provinceId)
    );

    const districtData = await myLib.getDistrictsByProvinceID(provinceId);
    const district = districtData.find(
      (d) => String(d.code) === String(districtId)
    );

    const wardData = await myLib.getWardsByDistrictsID(districtId);
    const ward = wardData.find((w) => String(w.code) === String(wardId));
    let houseNumUI = "";
    houseNum ? (houseNumUI = `Số nhà ${houseNum}, `) : "";

    const customerData = [
      {
        fullName: `${lastName} ${firstName}`,
        phoneNumber: `${phone}`,
        address: `${houseNum ? `Số nhà ${houseNum}, ` : ""}${
          ward?.name || ""
        }, ${district?.name || ""}, ${province?.name || ""}`,
        message: `${message}`,
      },
    ];

    form.classList.add("was-validated");
    return customerData;
  };

  const getItemInfo = (cart) => {
    return cart.map((item) => ({
      idSP: item.idSP,
      avatar: item.avatar,
      name: item.name,
      price: item.price,
      buyQuantity: item.buyQuantity,
      totalQuantity: item.totalQuantity - item.buyQuantity,
    }));
  };

  const closeBtn = document.querySelector(".btn-close");
  const buyBtn = document.querySelector(".buy-btn");
  const getTotalMoney = (cart) => {
    return cart.reduce((sum, item) => sum + item.price * item.buyQuantity, 0);
  };

  Array.prototype.slice.call(forms).forEach(function (form) {
    buyBtn.addEventListener("click", () => {
      form.reset();
      form.classList.remove("was-validated");
      showError(requiredPhone, false);
      showError(validPhone, false);
      phoneInput.classList.remove("is-invalid");
      isSubmitted = false;
    });

    form.addEventListener("submit", async function handler(e) {
      form.removeEventListener("submit", handler);
      e.preventDefault();
      const confirmBtn = form.querySelector(".confirm-btn");
      if (confirmBtn) confirmBtn.disabled = true;
      const customerData = await handleSubmit(e, form);
      const cart = myLib.getCart();
      const productList = myLib.getTotalItems();
      if (!myLib.checkProductQuantity(cart, productList)) {
        if (confirmBtn) confirmBtn.disabled = false;
        return;
      }

      if (!validOrder || !cart || cart.length === 0) {
        Toastify({
          text: "Giỏ hàng đang trống hoặc có lỗi xảy ra!",
          duration: 3000,
          style: { background: "#f44336" },
        }).showToast();
        if (confirmBtn) confirmBtn.disabled = false;
        return;
      }

      if (customerData && validOrder) {
        const orderData = {
          id: createRandomId(4),
          customerInfo: customerData,
          orderDate: getCurrentDate(),
          orderInfo: getItemInfo(cart),
          totalBuyQuantity: getTotalBuyQuantity(cart, "buyQuantity"),
          totalMoney: getTotalMoney(cart),
        };

        try {
          //await saveOrder(orderData);
          await updateProductQuantities(cart, productList);
          await myLib.addNewOrder(orderData);

          clearCart();

          updateTotalQuantity([]);
          window.dispatchEvent(new Event("storage"));
          await refreshProductList();
          closeBtn.click();
          window.location.href = "/L0-JS/html/bill.html";
        } catch (err) {
          console.error("Lỗi khi tạo đơn hàng:", err);
        }
      }
    });
  });
})();

export const showError = (element, show) => {
  if (element) {
    element.style.display = show ? "block" : "none";
  } else {
    console.error("Element not found:", element);
  }
};

const phoneInput = document.getElementById("phone");
const requiredPhone = document.getElementById("requiredPhone");
const validPhone = document.getElementById("validPhone");
const phoneRegex = /^[0-9]{10}$/;

export const validatePhone = (phoneNumber) => {
  if (phoneNumber === "") {
    showError(requiredPhone, true);
    showError(validPhone, false);
    phoneInput.classList.add("is-invalid");
    return false;
  } else if (!phoneRegex.test(phoneNumber)) {
    showError(requiredPhone, false);
    showError(validPhone, true);
    phoneInput.classList.add("is-invalid");
    return false;
  } else {
    showError(requiredPhone, false);
    showError(validPhone, false);
    phoneInput.classList.remove("is-invalid");
    return true;
  }
};

const saveOrder = async (order) => {
  try {
    const response = await fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if (!response.ok) throw new Error("Lỗi khi lưu đơn hàng");
    alert("Xác nhận đơn hàng thành công");
  } catch (error) {
    console.error("Lỗi khi lưu đơn hàng:", error);
    alert("Có lỗi xảy ra khi lưu đơn hàng");
  }
};

function refreshProductList() {
  fetch("http://localhost:3000/products")
    .then((res) => res.json())
    .then((updatedData) => {
      renderItems(updatedData);
    });
}

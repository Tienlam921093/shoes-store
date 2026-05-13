import { getTotalBuyQuantity } from "../js/script.js";
//import { keyLocalStorageListSP } from "./ProductData.js";
import myLib from "../js/myLib.js";

const orders = await myLib.getListOrders();

const renderBills = (orders) => {
  getTotalBuyQuantity(myLib.getCart(), "buyQuantity");
  const billItems = document.querySelector(".bill-items");
  billItems.innerHTML = "";

  if (!Array.isArray(orders)) {
    console.error("Orders is not an array:", orders);
    return;
  }

  orders.forEach((order) => {
    const billRow = document.createElement("tr");

    const customer =
      Array.isArray(order.customerInfo) && order.customerInfo[0]
        ? order.customerInfo[0]
        : { fullName: "N/A", phoneNumber: "N/A", address: "N/A", message: "" };

    const orderItems = `
      <div class="container">
        <h6 class="text-center">Thông tin mua hàng</h6>
        <div class="overflow-auto" style="max-height: 200px;">
          <div class="card mb-3">
            <div class="card-header">
              <h6 class="mb-0">Sản phẩm</h6>
            </div>
            <div class="card-body p-0">
              <ul class="list-group list-group-flush">
                ${
                  Array.isArray(order.orderInfo)
                    ? order.orderInfo
                        .map((item) => {
                          return `
                          <li class="list-group-item">
                            <div class="d-flex align-items-center">
                              <img src="${item.avatar}" width="60px" class="img-fluid rounded me-3" alt="Product Image">
                              <div>
                                <h6 class="mb-1 text-capitalize">${item.name}</h6>
                                <p class="mb-0">Price: $${item.price} - Quantity: ${item.buyQuantity}</p>
                              </div>
                            </div>
                          </li>
                        `;
                        })
                        .join("")
                    : "<li class='list-group-item text-danger'>Không có sản phẩm</li>"
                }
              </ul>
            </div>
            <div class="card-footer text-end">
              <div class="row">
                <div class="col-6 text-start"><strong>Tổng số sản phẩm:</strong> ${
                  order.totalBuyQuantity
                }</div>
              </div>
              <div class="row">
                <div class="col-6 text-start"><strong>Tổng số tiền:</strong> ${
                  order.totalMoney
                }</div>
              </div>
            </div>
          </div>

          <section class="card" style="gap: 10px; margin-top: 16px; width: 480px">
            <div class="card-header text-start">
              <h6 class="mb-0">Khách hàng</h6>
            </div>
            <div class="card-body p-3">
              <div class="row text-start">
                <div class="col-4"><strong>Tên khách hàng:</strong></div>
                <div class="col-8">${customer.fullName}</div>
              </div>
              <div class="row text-start">
                <div class="col-4"><strong>Số điện thoại:</strong></div>
                <div class="col-8">${customer.phoneNumber}</div>
              </div>
              <div class="row text-start">
                <div class="col-4"><strong>Địa chỉ:</strong></div>
                <div class="col-8">${customer.address}</div>
              </div>
              <div class="row text-start">
                <div class="col-4"><strong>Tin nhắn:</strong></div>
                <div class="col-8">${customer.message}</div>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    const billUI = `
      <td class="d-flex flex-column">
        ${order.id}
        <div>
          <button type="button" class="btn btn-primary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
            Details
          </button>
          <ul class="dropdown-menu">
            ${orderItems}
          </ul>
        </div>
      </td>
      <td>${customer.fullName}</td>
      <td>${order.orderDate}</td>
      <td>${Array.isArray(order.orderInfo) ? order.orderInfo.length : 0}</td>
      <td>${order.totalBuyQuantity}</td>
      <td>${order.totalMoney}</td>
      <td>
        <button 
          class="btn-return btn btn-outline-danger px-2 py-0"
          data-bs-toggle="modal" data-bs-target="#returnConfirmationModal"
          data-id=${order.id}>
          &times;
        </button>
      </td>
    `;

    billRow.innerHTML = billUI;
    billItems.append(billRow);
  });

  const returnButtons = billItems.querySelectorAll(".btn-return");
  returnButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idOrder = btn.getAttribute("data-id");
      confirmReturnButton.setAttribute("data-id", idOrder);
    });
  });
};

const confirmReturnButton = document.querySelector("#confirmReturnBtn");
confirmReturnButton.addEventListener("click", async () => {
  const idOrder = confirmReturnButton.getAttribute("data-id");
  const findOrder = orders.find((order) => order.id === idOrder);

  if (findOrder && Array.isArray(findOrder.orderInfo)) {
    for (const item of findOrder.orderInfo) {
      // Lấy sản phẩm hiện tại từ server
      const res = await fetch(`http://localhost:3000/products/${item.idSP}`);
      if (!res.ok) continue;
      const product = await res.json();
      // Cộng lại số lượng
      const updatedQuantity = product.totalQuantity + item.buyQuantity;
      // Gửi PATCH lên server
      await fetch(`http://localhost:3000/products/${item.idSP}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ totalQuantity: updatedQuantity }),
      });
    }
  }

  // Xóa đơn hàng
  await removeOrder(idOrder);
  const updatedOrders = orders.filter((order) => order.id !== idOrder);
  renderBills(updatedOrders);

  const returnModal = bootstrap.Modal.getInstance(
    document.getElementById("returnConfirmationModal")
  );
  await refreshProductList();
  returnModal.hide();
  window.dispatchEvent(new Event("storage"));
  fetch("http://localhost:3000/products")
    .then((res) => res.json())
    .then((updatedData) => {
      localStorage.setItem("DANHSACHSP", JSON.stringify(updatedData));
      renderItems(updatedData);
    });
});

const removeOrder = async (idOrder) => {
  try {
    await myLib.deleteOrder(idOrder);
  } catch (error) {
    console.error("Có lỗi xảy ra khi xoá đơn hàng!", error);
  }
};

if (orders) {
  renderBills(orders);
} else {
  console.error("Failed to fetch orders");
}

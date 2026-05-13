import {
  keyLocalStorageItemCart,
  keyLocalStorageListSP,
  listData,
} from "../js/ProductData.js";

const myLib = (() => {
  "use strict";
  const saveDataToStorage = (key, value) => {
    return localStorage.setItem(key, value);
  };
  const getDataFromStorage = (key) => {
    return localStorage.getItem(key);
  };

  const saveData = () => {
    if (!listData || !Array.isArray(listData)) return [];
    saveDataToStorage(keyLocalStorageListSP, JSON.stringify(listData));
  };

  (() => {
    const data = getDataFromStorage(keyLocalStorageListSP);
    if (!data) saveData();
  })();

  const getTotalItems = () => {
    const savedData = getDataFromStorage(keyLocalStorageListSP);
    const data = JSON.parse(savedData);
    if (!data || !Array.isArray(data)) return [];
    return data;
  };

  const getCart = () => {
    const savedCart = getDataFromStorage(keyLocalStorageItemCart);
    const cartData = JSON.parse(savedCart);
    if (!cartData || !Array.isArray(cartData)) return [];
    return cartData;
  };

  const saveCart = (cart) => {
    if (!cart || !Array.isArray(cart)) return [];
    saveDataToStorage(keyLocalStorageItemCart, JSON.stringify(cart));
  };

  const fetchData = async (url) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return await response.json();
    } catch (error) {
      console.error("Fetch error:", error);
      return null;
    }
  };

  const baseUrl = "https://provinces.open-api.vn/api";

  const getProvinceData = () => fetchData(`${baseUrl}/p`);

  const getDistrictsByProvinceID = (provinceId) => {
    if (!provinceId) {
      console.error("Province ID is required");
      return Promise.resolve([]);
    }
    return fetchData(`${baseUrl}/p/${provinceId}?depth=2`).then(
      (data) => data?.districts || []
    );
  };

  const getWardsByDistrictsID = (districtId) => {
    if (!districtId) {
      console.error("District ID is required");
      return Promise.resolve([]);
    }
    return fetchData(`${baseUrl}/d/${districtId}?depth=2`).then(
      (data) => data?.wards || []
    );
  };

  const API = "http://localhost:3000/orders";

  const getListOrders = async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) {
        alert("Có lỗi xảy ra!");
        return [];
      }
      const data = await res.json();
      return data;
    } catch (e) {
      Toastify({
        text: "Server không thể kết nối! Vui lòng thử lại sau.",
        duration: 5000,
        style: {
          background: "#f44336",
        },
      }).showToast();
      return [];
    }
  };

  const addNewOrder = async (order) => {
    try {
      const options = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(order),
      };
      const res = await fetch(API, options);
      if (res.ok) {
        alert("Đặt hàng thành công!");
      }
      return res;
    } catch (e) {
      Toastify({
        text: "Server không thể kết nối! Vui lòng thử lại sau",
        duration: 5000,
        style: {
          background: "#f44336",
        },
        close: true,
      }).showToast();
      console.error(e);
    }
  };

  const deleteOrder = async (id) => {
    try {
      const options = {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      };
      const res = await fetch(`${API}/${id}`, options);
      return res;
    } catch (e) {
      alert("Có lỗi xảy ra khi trả hàng!");
    }
  };

  const getTotal = (arr, prop = null) => {
    const isNumber = arr.every((item) => typeof item === "number");
    if (isNumber) {
      return arr.reduce((acc, cur) => acc + cur, 0);
    } else if (prop !== null) {
      return arr.reduce((acc, cur) => acc + cur[prop], 0);
    } else {
      alert("Có lỗi xảy ra khi tính tổng");
    }
  };

  const checkProductQuantity = (cartItems, productList) => {
    return cartItems.every((cartItem) => {
      const productId = cartItem.id || cartItem.idSP;
      if (!productId) {
        console.error("Sản phẩm không có id");
        return false;
      }
      const product = productList.find(
        (p) => String(p.id) === String(productId)
      );
      if (!product) {
        console.error(`Không tìm thấy sản phẩm với id: ${productId}`);
        return false;
      }
      const quantityToBuy = cartItem.buyQuantity || cartItem.soLuong;
      if (quantityToBuy > product.totalQuantity) {
        alert(
          `Số lượng mua (${quantityToBuy}) vượt quá tồn kho (${product.totalQuantity}) của sản phẩm: ${product.name}`
        );
        return false;
      }
      return true;
    });
  };

  return {
    getDataFromStorage,
    saveDataToStorage,
    getTotalItems,
    getCart,
    saveCart,
    getProvinceData,
    getDistrictsByProvinceID,
    getWardsByDistrictsID,
    getListOrders,
    addNewOrder,
    deleteOrder,
    getTotal,
    checkProductQuantity,
  };
})();

export default myLib;

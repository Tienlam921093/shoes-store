import myLib from "../js/myLib.js";

const clearOptions = (selectedElement) => {
  selectedElement.innerHTML = "";
};

const addDefaultOption = (selectedElement, text) => {
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = text;
  selectedElement.appendChild(defaultOption);
};

const loadProvinceData = async () => {
  try {
    const provinceData = await myLib.getProvinceData();
    const provinceSelect = document.getElementById("province");
    if (provinceData) {
      provinceData.forEach((province) => {
        const option = document.createElement("option");
        option.value = province.code;
        option.textContent = province.name;
        provinceSelect.appendChild(option);
      });
    } else {
      alert("Không thể tải dữ liệu tỉnh/thành phố.");
    }
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu tỉnh/thành phố:", error);
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  await loadProvinceData();
});

const loadDistrictData = async (provinceId) => {
  const districtSelect = document.getElementById("district");
  const wardSelect = document.getElementById("ward");

  clearOptions(districtSelect);
  clearOptions(wardSelect);
  addDefaultOption(districtSelect, "--Chọn Huyện/ Quận--");
  addDefaultOption(wardSelect, "--Chọn Phường/Xã--");

  wardSelect.disabled = true;

  if (!provinceId) {
    districtSelect.disabled = true;
    return;
  }

  const districtData = await myLib.getDistrictsByProvinceID(provinceId);
  if (districtData) {
    districtData.forEach((district) => {
      const option = document.createElement("option");
      option.value = district.code;
      option.textContent = district.name;
      districtSelect.appendChild(option);
    });
    districtSelect.disabled = false;
  } else {
    alert("Không thể tải dữ liệu huyện.");
  }
};

const loadWardData = async (districtId) => {
  const wardSelect = document.getElementById("ward");
  clearOptions(wardSelect);
  addDefaultOption(wardSelect, "--Chọn Phường/Xã--");

  if (!districtId) {
    wardSelect.disabled = true;
    return;
  }

  const wardData = await myLib.getWardsByDistrictsID(districtId);
  if (wardData) {
    wardData.forEach((ward) => {
      const option = document.createElement("option");
      option.value = ward.code;
      option.textContent = ward.name;
      wardSelect.appendChild(option);
    });
    wardSelect.disabled = false;
  } else {
    alert("Không thể tải dữ liệu xã.");
  }
};

document.addEventListener("DOMContentLoaded", async () => {
  await loadProvinceData();

  document
    .getElementById("province")
    .addEventListener("change", async (event) => {
      const provinceId = event.target.value;
      if (provinceId) {
        await loadDistrictData(provinceId);
        document.getElementById("ward").disabled = true;
      } else {
        document.getElementById("district").disabled = true;
        document.getElementById("ward").disabled = true;
      }
    });

  document
    .getElementById("district")
    .addEventListener("change", async (event) => {
      const districtId = Number(event.target.value);
      if (districtId && !isNaN(districtId)) {
        await loadWardData(districtId);
      } else {
        console.warn("District ID không hợp lệ:", event.target.value);
        document.getElementById("ward").disabled = true;
      }
    });
});

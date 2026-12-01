(function () {
  var site = window.SITE || {};

  document.querySelectorAll("[data-tel]").forEach(function (el) {
    if (site.phoneTel) el.href = "tel:" + site.phoneTel;
    if (el.getAttribute("data-tel") === "text" && site.phoneDisplay) {
      el.textContent = site.phoneDisplay;
    }
  });

  var route = document.getElementById("route-link");
  var org = document.getElementById("org-link");
  var map = document.getElementById("map");
  if (route && site.mapsRoute) route.href = site.mapsRoute;
  if (org && site.mapsOrg) org.href = site.mapsOrg;
  if (map && site.mapWidget) map.src = site.mapWidget;

  var gallery = document.getElementById("gallery");
  var photos = Array.isArray(site.photos) ? site.photos.filter(Boolean) : [];
  if (gallery && photos.length) {
    var grid = gallery.querySelector(".gallery-grid");
    photos.forEach(function (src, index) {
      var img = document.createElement("img");
      img.src = src;
      img.alt = "У Светланы, фото " + (index + 1);
      grid.appendChild(img);
    });
    gallery.hidden = false;
  }

  var form = document.getElementById("zayavka");
  if (!form) return;

  var addressField = document.getElementById("address-field");
  var errorBox = document.getElementById("form-error");
  var result = document.getElementById("result");
  var orderText = document.getElementById("order-text");
  var maxLink = document.getElementById("max-link");
  var smsLink = document.getElementById("sms-link");
  var copyBtn = document.getElementById("copy-order");
  var dateInput = form.querySelector('[name="date"]');
  var guestServices = ["Стол в кафе", "Банкет", "Сауна", "Чан"];

  function localISO(date) {
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  if (dateInput) dateInput.min = localISO(new Date());

  function selectedServices() {
    return Array.prototype.slice
      .call(form.querySelectorAll('input[name="service"]:checked'))
      .map(function (input) { return input.value; });
  }

  function toggleAddress() {
    var delivery = selectedServices().indexOf("Доставка") !== -1;
    addressField.hidden = !delivery;
    if (!delivery) form.elements.deliveryAddress.value = "";
  }

  form.addEventListener("change", toggleAddress);

  function showError(message) {
    errorBox.hidden = false;
    errorBox.textContent = message;
  }

  function formatDate(value) {
    var parts = value.split("-");
    if (parts.length !== 3) return value;
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      weekday: "long",
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorBox.hidden = true;
    result.hidden = true;

    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.trim();
    var services = selectedServices();
    var date = form.elements.date.value;
    var time = form.elements.time.value;
    var guests = form.elements.guests.value.trim();
    var occasion = form.elements.occasion.value.trim();
    var comment = form.elements.comment.value.trim();
    var deliveryAddress = form.elements.deliveryAddress.value.trim();
    var digits = phone.replace(/\D/g, "");

    if (name.length < 2) {
      showError("Напишите, как к вам обращаться.");
      form.elements.name.focus();
      return;
    }
    if (digits.length < 10) {
      showError("Нужен телефон, чтобы подтвердить заявку.");
      form.elements.phone.focus();
      return;
    }
    if (!services.length) {
      showError("Отметьте, что хотите заказать.");
      return;
    }
    if (!date) {
      showError("Укажите дату.");
      form.elements.date.focus();
      return;
    }
    if (date < localISO(new Date())) {
      showError("Дата уже прошла. Выберите другой день.");
      form.elements.date.focus();
      return;
    }
    var needsGuests = services.some(function (service) {
      return guestServices.indexOf(service) !== -1;
    });
    if (needsGuests && (!guests || Number(guests) < 1)) {
      showError("Напишите, сколько будет гостей.");
      form.elements.guests.focus();
      return;
    }
    if (services.indexOf("Доставка") !== -1 && deliveryAddress.length < 3) {
      showError("Напишите адрес доставки.");
      form.elements.deliveryAddress.focus();
      return;
    }

    var lines = [
      "Заявка с сайта «У Светланы»",
      "",
      "Имя: " + name,
      "Телефон: " + phone,
      "Что: " + services.join(", "),
    ];
    if (occasion) lines.push("Повод: " + occasion);
    lines.push("Дата: " + formatDate(date));
    if (time) lines.push("Время: " + time);
    if (guests) lines.push("Гостей: " + guests);
    if (deliveryAddress) lines.push("Адрес доставки: " + deliveryAddress);
    if (comment) lines.push("Комментарий: " + comment);

    var text = lines.join("\n");
    var profile = (site.maxProfile || "").trim();
    var smsTo = site.smsTo || site.phoneTel || "+79278270250";
    var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    var smsHref = "sms:" + smsTo + (ios ? "&" : "?") + "body=" + encodeURIComponent(text);
    orderText.textContent = text;
    if (smsLink) smsLink.href = smsHref;
    if (maxLink) {
      maxLink.href = profile || "https://web.max.ru/";
      maxLink.textContent = profile ? "Открыть чат в Максе" : "Открыть Макс";
    }
    result.hidden = false;
    result.scrollIntoView({ block: "nearest" });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = orderText.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "Скопировано";
        });
        return;
      }
      copyBtn.textContent = "Выделите текст ниже";
    });
  }
})();

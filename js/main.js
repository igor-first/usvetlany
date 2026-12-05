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
  var resultTitle = document.getElementById("result-title");
  var resultBody = document.getElementById("result-body");
  var orderText = document.getElementById("order-text");
  var smsLink = document.getElementById("sms-link");
  var copyBtn = document.getElementById("copy-order");
  var submitBtn = form.querySelector('[type="submit"]');
  var dateInput = form.querySelector('[name="date"]');
  var guestServices = ["Стол в кафе", "Банкет", "Сауна", "Чан"];
  var submitLabel = submitBtn ? submitBtn.textContent : "Отправить заявку";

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

  function setSubmitting(busy) {
    if (!submitBtn) return;
    submitBtn.disabled = busy;
    submitBtn.textContent = busy ? "Отправляем…" : submitLabel;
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

  function buildLines(order) {
    var lines = [
      "Заявка с сайта «У Светланы»",
      "",
      "Имя: " + order.name,
      "Телефон: " + order.phone,
      "Что: " + order.services.join(", "),
    ];
    if (order.occasion) lines.push("Повод: " + order.occasion);
    lines.push("Дата: " + formatDate(order.date));
    if (order.time) lines.push("Время: " + order.time);
    if (order.guests) lines.push("Гостей: " + order.guests);
    if (order.deliveryAddress) lines.push("Адрес доставки: " + order.deliveryAddress);
    if (order.comment) lines.push("Комментарий: " + order.comment);
    lines.push("", "Получено: " + order.timestamp);
    return lines;
  }

  function showResult(ok, text) {
    result.hidden = false;
    result.classList.toggle("is-success", ok);
    result.classList.toggle("is-error", !ok);
    if (resultTitle) {
      resultTitle.textContent = ok ? "Заявка принята" : "Не удалось отправить";
    }
    if (resultBody) {
      resultBody.textContent = ok
        ? "Мы зафиксировали заказ и отправили уведомление владельцу. Перезвоним, чтобы подтвердить время."
        : "Заявка не сохранилась. Позвоните в кафе или отправьте текст заказа по SMS — кнопка ниже.";
    }
    orderText.textContent = text;
    var smsTo = site.smsTo || site.phoneTel || "+79278270250";
    var ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    var smsHref = "sms:" + smsTo + (ios ? "&" : "?") + "body=" + encodeURIComponent(text);
    if (smsLink) smsLink.href = smsHref;
    result.scrollIntoView({ block: "nearest" });
  }

  function validate() {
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
      return null;
    }
    if (digits.length < 10) {
      showError("Нужен телефон, чтобы подтвердить заявку.");
      form.elements.phone.focus();
      return null;
    }
    if (!services.length) {
      showError("Отметьте, что хотите заказать.");
      return null;
    }
    if (!date) {
      showError("Укажите дату.");
      form.elements.date.focus();
      return null;
    }
    if (date < localISO(new Date())) {
      showError("Дата уже прошла. Выберите другой день.");
      form.elements.date.focus();
      return null;
    }
    var needsGuests = services.some(function (service) {
      return guestServices.indexOf(service) !== -1;
    });
    if (needsGuests && (!guests || Number(guests) < 1)) {
      showError("Напишите, сколько будет гостей.");
      form.elements.guests.focus();
      return null;
    }
    if (services.indexOf("Доставка") !== -1 && deliveryAddress.length < 3) {
      showError("Напишите адрес доставки.");
      form.elements.deliveryAddress.focus();
      return null;
    }

    return {
      name: name,
      phone: phone,
      services: services,
      date: date,
      time: time,
      guests: guests,
      occasion: occasion,
      comment: comment,
      deliveryAddress: deliveryAddress,
      timestamp: new Date().toISOString(),
    };
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorBox.hidden = true;
    result.hidden = true;
    result.classList.remove("is-success", "is-error");

    var order = validate();
    if (!order) return;

    var lines = buildLines(order);
    var text = lines.join("\n");
    var endpoint = (site.formEndpoint || "").trim();

    if (!endpoint) {
      showError(
        "Онлайн-приём заявок ещё настраивают. Позвоните: " +
          (site.phoneDisplay || site.phoneTel || "+7 (927) 827-02-50")
      );
      showResult(false, text);
      return;
    }

    setSubmitting(true);

    /* text/plain — простой CORS-запрос без preflight к Apps Script */
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(order),
      redirect: "follow",
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text().then(function (body) {
          var parsed = null;
          try {
            parsed = body ? JSON.parse(body) : null;
          } catch (ignore) {
            parsed = null;
          }
          if (parsed && parsed.ok === false) {
            throw new Error(parsed.error || "backend");
          }
          return parsed;
        });
      })
      .then(function () {
        showResult(true, text);
        form.reset();
        toggleAddress();
        if (dateInput) dateInput.min = localISO(new Date());
      })
      .catch(function () {
        showError("Не удалось отправить заявку. Попробуйте ещё раз или позвоните в кафе.");
        showResult(false, text);
      })
      .then(function () {
        setSubmitting(false);
      });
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

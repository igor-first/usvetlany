/**
 * Бэкенд заявок «У Светланы» для Google Apps Script.
 *
 * Куда вставить: Google Таблица → Расширения → Apps Script → этот файл.
 * Свойства скрипта (шестерёнка → Свойства скрипта):
 *   SMSRU_API_ID  — api_id из sms.ru → Настройки → API
 *   SMSRU_TO      — номер Дениса, цифры: 79278270250
 *   SMSRU_FROM    — НЕ задавать по умолчанию (letter-sender).
 *                   Имя-отправитель для MegaFon платное (связь с оператором).
 *                   Без SMSRU_FROM sms.ru шлёт с системного/числового отправителя.
 *                   Если всё равно ошибка 204 — в кабинете sms.ru сменить
 *                   отправителя по умолчанию с буквенного имени на системный.
 *
 * Деплой: Deploy → New deployment → Type: Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * URL вида …/exec вставить в js/config.js → formEndpoint
 */

/** ID таблицы «Заявки У Светланы» */
var SPREADSHEET_ID = "14-q2NHOW-QhiGzrJUBI0Y4VO1R1GZAwA";
var SHEET_NAME = "Заявки";

var HEADER = [
  "Время",
  "Имя",
  "Телефон",
  "Услуги",
  "Дата",
  "Время визита",
  "Гостей",
  "Повод",
  "Адрес доставки",
  "Комментарий",
];

function ordersSheet_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  return sheet;
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || "{}";
    var data = JSON.parse(raw);
    ensureHeader_();
    appendOrder_(data);
    var smsOk = true;
    var smsError = "";
    try {
      notifySms_(formatSms_(data));
    } catch (smsErr) {
      smsOk = false;
      smsError = String(smsErr && smsErr.message ? smsErr.message : smsErr);
    }
    return json_({ ok: true, sms: smsOk, smsError: smsError || undefined });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doGet() {
  return ContentService.createTextOutput("ok");
}

function ensureHeader_() {
  var sheet = ordersSheet_();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER);
    return;
  }
  var first = sheet.getRange(1, 1, 1, HEADER.length).getValues()[0];
  if (String(first[0]) !== HEADER[0]) {
    sheet.insertRowBefore(1);
    sheet.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
  }
}

function appendOrder_(data) {
  var sheet = ordersSheet_();
  var services = Array.isArray(data.services)
    ? data.services.join(", ")
    : String(data.services || "");
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || "",
    data.phone || "",
    services,
    data.date || "",
    data.time || "",
    data.guests || "",
    data.occasion || "",
    data.deliveryAddress || "",
    data.comment || "",
  ]);
}

/** Короткий текст под SMS (кириллица дорого по сегментам). */
function formatSms_(data) {
  var services = Array.isArray(data.services)
    ? data.services.join(", ")
    : String(data.services || "");
  var parts = [
    "Заявка У Светланы",
    (data.name || "—") + ", " + (data.phone || "—"),
    services || "—",
  ];
  if (data.date || data.time) {
    parts.push([data.date, data.time].filter(Boolean).join(" "));
  }
  if (data.guests) parts.push("Гостей: " + data.guests);
  if (data.occasion) parts.push(data.occasion);
  if (data.deliveryAddress) parts.push("Адрес: " + data.deliveryAddress);
  if (data.comment) parts.push(String(data.comment).slice(0, 80));
  return parts.join("\n");
}

function notifySms_(text) {
  var props = PropertiesService.getScriptProperties();
  var apiId = props.getProperty("SMSRU_API_ID");
  var to = (props.getProperty("SMSRU_TO") || "79278270250").replace(/\D/g, "");
  // Letter-sender только если явно задан непустой SMSRU_FROM (не рекомендуем для MegaFon).
  var from = String(props.getProperty("SMSRU_FROM") || "").trim();
  if (!apiId) {
    throw new Error("Не задан SMSRU_API_ID в свойствах скрипта");
  }
  if (!to) {
    throw new Error("Не задан SMSRU_TO в свойствах скрипта");
  }

  var payload = {
    api_id: apiId,
    to: to,
    msg: text,
    json: "1",
  };
  if (from) payload.from = from;

  var response = UrlFetchApp.fetch("https://sms.ru/sms/send", {
    method: "post",
    payload: payload,
    muteHttpExceptions: true,
  });
  var code = response.getResponseCode();
  var body = response.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error("SMS.ru HTTP " + code + ": " + body);
  }
  var parsed;
  try {
    parsed = JSON.parse(body);
  } catch (ignore) {
    throw new Error("SMS.ru: не JSON: " + body);
  }
  if (String(parsed.status) !== "OK" || Number(parsed.status_code) !== 100) {
    throw new Error(
      "SMS.ru status " + parsed.status_code + ": " + (parsed.status_text || body)
    );
  }
  var smsMap = parsed.sms || {};
  var phoneResult = smsMap[to];
  if (phoneResult && String(phoneResult.status) === "ERROR") {
    throw new Error(
      "SMS.ru номер " + to + ": " + phoneResult.status_code + " " + (phoneResult.status_text || "")
    );
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

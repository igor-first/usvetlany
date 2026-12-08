/**
 * Бэкенд заявок «У Светланы» для Google Apps Script.
 *
 * Куда вставить: Google Таблица → Расширения → Apps Script → этот файл.
 * Свойства скрипта (шестерёнка → Свойства скрипта):
 *   NOTIFY_EMAIL  — куда слать письмо о заявке (пока Игорь; позже — Денис).
 *                   Если не задано — Session.getActiveUser().getEmail()
 *                   (аккаунт, от которого выполняется веб-приложение).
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
    var emailOk = true;
    var emailError = "";
    try {
      notifyEmail_(formatEmail_(data));
    } catch (emailErr) {
      emailOk = false;
      emailError = String(emailErr && emailErr.message ? emailErr.message : emailErr);
    }
    return json_({
      ok: true,
      email: emailOk,
      emailError: emailError || undefined,
    });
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

/** Полный текст заявки для письма. */
function formatEmail_(data) {
  var services = Array.isArray(data.services)
    ? data.services.join(", ")
    : String(data.services || "");
  var lines = [
    "Новая заявка с сайта «У Светланы»",
    "",
    "Имя: " + (data.name || "—"),
    "Телефон: " + (data.phone || "—"),
    "Услуги: " + (services || "—"),
    "Дата: " + (data.date || "—"),
    "Время визита: " + (data.time || "—"),
    "Гостей: " + (data.guests || "—"),
    "Повод: " + (data.occasion || "—"),
    "Адрес доставки: " + (data.deliveryAddress || "—"),
    "Комментарий: " + (data.comment || "—"),
    "",
    "Время заявки: " + (data.timestamp || new Date().toISOString()),
  ];
  return lines.join("\n");
}

function notifyEmail_(text) {
  var props = PropertiesService.getScriptProperties();
  var to = String(props.getProperty("NOTIFY_EMAIL") || "").trim();
  if (!to) {
    to = String(Session.getActiveUser().getEmail() || "").trim();
  }
  if (!to) {
    throw new Error("Не задан NOTIFY_EMAIL и нет email активного пользователя");
  }
  MailApp.sendEmail({
    to: to,
    subject: "Заявка У Светланы",
    body: text,
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/** Разовый запуск из редактора: выдать право MailApp.sendEmail. */
function authorizeMail() {
  MailApp.getRemainingDailyQuota();
}

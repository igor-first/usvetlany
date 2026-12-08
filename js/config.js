/* Контакты и приём заявок кафе «У Светланы».
 *
 * Заявки: гость → POST на formEndpoint (Google Apps Script) →
 * строка в Google Таблице + письмо на NOTIFY_EMAIL через MailApp.
 * Адрес получателя НЕ кладём в git — только в свойствах Apps Script.
 *
 * Таблица:
 * https://docs.google.com/spreadsheets/d/14-q2NHOW-QhiGzrJUBI0Y4VO1R1GZAwA/
 *
 * Разовая настройка (Игорь / Денис):
 * 1. Открыть таблицу → Расширения → Apps Script →
 *    вставить код из scripts/order-backend.gs → сохранить.
 * 2. В Apps Script: шестерёнка → Свойства скрипта →
 *    NOTIFY_EMAIL = адрес получателя (сейчас Игорь; позже — Денис).
 *    Если свойство не задано — письмо уйдёт на email аккаунта
 *    Execute as (Session.getActiveUser().getEmail()).
 * 3. Deploy → New deployment / Manage deployments →
 *    New version → Web app → Execute as: Me,
 *    Who has access: Anyone → Deploy → скопировать URL.
 * 4. Вставить URL ниже в formEndpoint и задеплоить сайт на GitHub Pages.
 *
 * SMS.ru пока отключён (ошибки 221/204). Когда понадобится снова —
 * можно вернуть notifySms_ отдельно; для успеха заявки SMS не нужен.
 */
window.SITE = {
  phoneDisplay: "+7 (927) 827-02-50",
  phoneTel: "+79278270250",
  smsTo: "+79278270250",
  formEndpoint:
    "https://script.google.com/macros/s/AKfycbwVNj4oNc9OxD72aZb3ub4kwSVrNuSqdREGtIZ4pbNIEYt1T6i0LqqRec3coAV02KM4/exec",
  mapsOrg: "https://yandex.ru/maps/org/u_svetlany/223161667247/",
  mapsRoute: "https://yandex.ru/maps/?rtext=~54.208144,49.917018&rtt=auto",
  mapWidget:
    "https://yandex.ru/map-widget/v1/?ll=49.917018%2C54.208144&z=16&ol=biz&oid=223161667247",
  photos: [],
};

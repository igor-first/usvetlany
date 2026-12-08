/* Контакты и приём заявок кафе «У Светланы».
 *
 * Заявки: гость → POST на formEndpoint (Google Apps Script) →
 * строка в Google Таблице + SMS Денису через SMS.ru.
 * api_id SMS.ru НЕ кладём в git — только в свойствах Apps Script.
 *
 * Таблица:
 * https://docs.google.com/spreadsheets/d/14-q2NHOW-QhiGzrJUBI0Y4VO1R1GZAwA/
 *
 * Разовая настройка (Игорь / Денис):
 * 1. Открыть таблицу → Расширения → Apps Script →
 *    вставить код из scripts/order-backend.gs → сохранить.
 * 2. Зарегистрироваться на https://sms.ru → пополнить баланс →
 *    Настройки → API → скопировать api_id.
 * 3. В Apps Script: шестерёнка → Свойства скрипта →
 *    SMSRU_API_ID = … (api_id)
 *    SMSRU_TO = 79278270250  (телефон Дениса)
 *    SMSRU_FROM — НЕ задавать (letter-sender; для MegaFon нужна платная
 *    связь с оператором). Без FROM — системный/числовой отправитель.
 *    Если SMS ошибка 204 — в sms.ru сменить отправителя по умолчанию
 *    с буквенного имени на системный.
 * 4. Deploy → New deployment → Web app → Execute as: Me,
 *    Who has access: Anyone → Deploy → скопировать URL.
 * 5. Вставить URL ниже в formEndpoint и задеплоить сайт на GitHub Pages.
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

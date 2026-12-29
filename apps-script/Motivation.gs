/**
 * Daaem Al-Mawaheb - Scheduled reader encouragement.
 *
 * Before running:
 * 1) Add DAA_MOTIVATION_SECRET in Apps Script Project Settings > Script properties.
 * 2) Add the same value as MOTIVATION_CRON_SECRET in Supabase Edge Function secrets.
 * 3) Set the Apps Script project timezone to Africa/Cairo.
 * 4) Run daaInstallMotivationTrigger once and approve the time-trigger permission.
 */

function daaInstallMotivationTrigger() {
  const secret = PropertiesService.getScriptProperties().getProperty("DAA_MOTIVATION_SECRET");
  if (!secret) throw new Error("Add DAA_MOTIVATION_SECRET in Script properties first.");

  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === "daaSendMotivationalNotifications") {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger("daaSendMotivationalNotifications")
    .timeBased()
    .everyDays(1)
    .atHour(19)
    .create();

  return "تم تثبيت الإرسال اليومي الساعة 7 مساءً حسب المنطقة الزمنية للمشروع.";
}

function daaSendMotivationalNotifications() {
  const secret = PropertiesService.getScriptProperties().getProperty("DAA_MOTIVATION_SECRET");
  if (!secret) throw new Error("DAA_MOTIVATION_SECRET is not configured.");

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (typeof daaEnsureColumns_ === "function") daaEnsureColumns_(sheet);

  const lastRow = sheet.getLastRow();
  const blockedUsers = new Set();

  if (lastRow >= 2) {
    const rows = sheet.getRange(2, 1, lastRow - 1, 22).getValues();
    rows.forEach(row => {
      const userId = String(row[15] || "").trim();
      const status = String(row[11] || "تم استلام الطلب").trim();
      if (userId && status !== "تم النشر") blockedUsers.add(userId);
    });
  }

  const response = UrlFetchApp.fetch(
    "https://xkraqrjkimkdawlazjyl.supabase.co/functions/v1/send-reader-motivation",
    {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({blocked_user_ids: Array.from(blockedUsers)}),
      headers: {
        apikey: "sb_publishable_QXPRwlQsN2-5a-hy5ejKJA_2tmf7MJr",
        "x-motivation-secret": secret
      },
      muteHttpExceptions: true
    }
  );

  const code = response.getResponseCode();
  const result = response.getContentText() || "{}";
  if (code < 200 || code >= 300) {
    throw new Error("فشل تشغيل الرسائل التحفيزية. HTTP " + code + ": " + result.slice(0, 700));
  }

  Logger.log("نتيجة الرسائل التحفيزية: " + result);
  return result;
}

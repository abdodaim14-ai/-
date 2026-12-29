/*******************************************************
 * داعم المواهب للقرآن الكريم - إدارة طلبات التلاوات
 * الأعمدة الأصلية A:J محفوظة كما هي.
 * K: رقم الطلب | L: الحالة | M: ملاحظات داخلية | N: آخر تحديث
 * O: مرات إعادة التقديم | P: حساب المتقدم | Q: سبب الرفض | R: السجل
 * S: موعد النشر | T: رابط المنشور | U: ملاحظة عامة | V: أرشفة الطلب من قائمة الطلبات الجديدة
 *******************************************************/
const DAA_FOLDER_NAME = "تلاوات داعم المواهب";
const DAA_DEFAULT_STATUS = "تم استلام الطلب";
const DAA_WORKFLOW = ["تم استلام الطلب","تم قبول الطلب","جاري تجهيز التلاوة","جاري المونتاج والهندسة الصوتية","تم تحديد موعد النشر","تم النشر"];
const DAA_SUPABASE_URL = "https://xkraqrjkimkdawlazjyl.supabase.co";
const DAA_SUPABASE_KEY = "sb_publishable_QXPRwlQsN2-5a-hy5ejKJA_2tmf7MJr";

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const p = (e && e.parameter) || {};
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    daaEnsureColumns_(sheet);

    if (p.action === "archive" || p.action === "unarchive") {
      daaRequireAdmin_(p.access_token);
      const requestId = String(p.requestId || "").trim();
      const rowNumber = daaFindRequestRow_(sheet, requestId);
      if (!rowNumber) throw new Error("الطلب غير موجود.");
      const archived = p.action === "archive";
      sheet.getRange(rowNumber, 22).setValue(archived);
      sheet.getRange(rowNumber, 14).setValue(new Date());
      return daaJson_({success:true, requestId, archived, message:archived ? "تمت إزالة الطلب من القائمة الجديدة مع الاحتفاظ به في الأرشيف." : "تمت إعادة الطلب إلى القائمة الجديدة."});
    }

    if (p.action === "review") {
      const adminUser = daaRequireAdmin_(p.access_token);
      const rowNumber = daaFindRequestRow_(sheet, String(p.requestId || "").trim());
      if (!rowNumber) throw new Error("الطلب غير موجود.");
      const status = String(p.status || "").trim();
      if (!DAA_WORKFLOW.includes(status) && !["مرفوض","مطلوب تعديل","قيد المراجعة"].includes(status)) throw new Error("حالة غير صحيحة.");
      const note = String(p.note || "").trim().slice(0, 1200);
      const scheduledAt = String(p.scheduledAt || "").trim().slice(0, 40);
      const publishedUrl = String(p.publishedUrl || "").trim().slice(0, 1000);
      const publicNote = String(p.publicNote || "").trim().slice(0, 1200);
      if (status === "مرفوض" && !note) throw new Error("اكتب سبب الرفض حتى يعرف المتقدم المطلوب تعديله.");
      if (status === "تم تحديد موعد النشر" && !scheduledAt) throw new Error("حدد موعد النشر أولاً.");
      if (status === "تم النشر" && publishedUrl && !/^https:\/\//i.test(publishedUrl)) throw new Error("رابط النشر غير صحيح.");
      const now = new Date();
      const previousStatus = String(sheet.getRange(rowNumber, 12).getValue() || DAA_DEFAULT_STATUS);
      let history = [];
      try { history = JSON.parse(String(sheet.getRange(rowNumber, 18).getValue() || "[]")); } catch (_) {}
      if (!Array.isArray(history)) history = [];
      if (!history.length) {
        const created = sheet.getRange(rowNumber, 1).getValue();
        history.push({status:previousStatus, at:created instanceof Date ? created.toISOString() : now.toISOString(), note:"تم استلام الطلب"});
      }
      const eventNote = status === "مرفوض" ? note : (publicNote || (status === "تم تحديد موعد النشر" ? "موعد النشر: " + scheduledAt : ""));
      history.push({status, at:now.toISOString(), note:eventNote, scheduledAt, publishedUrl});
      sheet.getRange(rowNumber, 12).setValue(status);
      sheet.getRange(rowNumber, 14).setValue(now);
      sheet.getRange(rowNumber, 17).setValue(status === "مرفوض" ? note : publicNote);
      sheet.getRange(rowNumber, 18, 1, 4).setValues([[JSON.stringify(history), scheduledAt, publishedUrl, publicNote]]);
      const applicantUserId = String(sheet.getRange(rowNumber, 16).getValue() || "").trim();
      // إرسال إشعار الجهاز من الخادم بعد حفظ الحالة، دون الاعتماد على بقاء صفحة الإدارة مفتوحة.
      // فشل الإشعار لا يلغي حفظ المرحلة ولا يوقف سير الطلب.
      const pushSent = applicantUserId
        ? daaSendApplicantPush_(p.access_token, applicantUserId, status, note, requestId, publishedUrl, publicNote, scheduledAt)
        : false;
      return daaJson_({success:true, requestId:p.requestId, status, notificationPending:!!applicantUserId && !pushSent, pushSent, history});
    }

    if (p.action === "replace") {
      const requestId = String(p.RequestId || "").trim();
      const phone = daaDigits_(p.Phone || "");
      const rowNumber = daaFindRequestRow_(sheet, requestId);
      if (!rowNumber) throw new Error("رقم الطلب غير موجود.");
      const savedPhone = daaDigits_(sheet.getRange(rowNumber, 3).getDisplayValue());
      if (!phone || phone !== savedPhone) throw new Error("رقم الهاتف غير مطابق للطلب.");
      if (!p.photoData && !p.audioData) throw new Error("اختر صورة أو تسجيلًا جديدًا للاستبدال.");
      const folder = daaGetOrCreateFolder_(DAA_FOLDER_NAME);
      const name = String(sheet.getRange(rowNumber, 2).getValue() || "قارئ").trim();
      if (p.photoData) {
        const photo = daaSaveBase64_(folder, p.photoData, String(p.photoMime || "image/jpeg"), "صورة_" + name + "_" + requestId + ".jpg");
        sheet.getRange(rowNumber, 9).setValue(photo.getUrl());
      }
      if (p.audioData) {
        const audio = daaSaveBase64_(folder, p.audioData, String(p.audioMime || "audio/mpeg"), "تلاوة_" + name + "_" + requestId + ".mp3");
        sheet.getRange(rowNumber, 10).setValue(audio.getUrl());
      }
      const revision = Number(sheet.getRange(rowNumber, 15).getValue() || 0) + 1;
      sheet.getRange(rowNumber, 12, 1, 4).setValues([["إعادة التقديم - قيد المراجعة", sheet.getRange(rowNumber, 13).getValue(), new Date(), revision]]);
      sheet.getRange(rowNumber, 17).clearContent();
      return daaJson_({success:true, requestId, status:"إعادة التقديم - قيد المراجعة"});
    }

    const name = String(p.Name || "").trim();
    const phone = String(p.Phone || "").trim();
    const surah = String(p.Surah || "").trim();
    if (!name || !phone || !surah) throw new Error("بيانات التسجيل الأساسية غير مكتملة.");
    const requestId = String(p.RequestId || daaGenerateRequestId_()).trim();
    if (daaFindRequestRow_(sheet, requestId)) return daaJson_({success:true, requestId, message:"الطلب مسجل بالفعل"});
    const folder = daaGetOrCreateFolder_(DAA_FOLDER_NAME);
    let photoUrl = "", audioUrl = "";
    if (p.photoData) photoUrl = daaSaveBase64_(folder, p.photoData, String(p.photoMime || "image/jpeg"), "صورة_" + name + "_" + requestId + ".jpg").getUrl();
    if (p.audioData) audioUrl = daaSaveBase64_(folder, p.audioData, String(p.audioMime || "audio/mpeg"), "تلاوة_" + name + "_" + requestId + ".mp3").getUrl();
    sheet.appendRow([
      new Date(), name, "'" + phone, surah,
      p.AyahFrom || "", p.AyahTo || "", p.PageFrom || "", p.PageTo || "",
      photoUrl, audioUrl, requestId, DAA_DEFAULT_STATUS, "", new Date(), 0, String(p.UserId || "").trim(), ""
    ]);
    // Notify the platform owner only after the request is safely stored.
    const ownerPushSent = daaSendNewRequestAdminPush_(name, surah, requestId);
    return daaJson_({success:true, requestId, status:DAA_DEFAULT_STATUS, adminNotificationSent:ownerPushSent});
  } catch (error) {
    return daaJson_({success:false, message:String(error && error.message || error)});
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}


/**
 * Sends a new-request alert to the configured admin device subscriptions.
 * Configure DAA_NEW_REQUEST_SECRET and DAA_ADMIN_USER_ID in Script Properties.
 */
function daaSendNewRequestAdminPush_(readerName, surah, requestId) {
  const secret = PropertiesService.getScriptProperties().getProperty("DAA_NEW_REQUEST_SECRET");
  const adminUserId = PropertiesService.getScriptProperties().getProperty("DAA_ADMIN_USER_ID");
  if (!secret || !adminUserId) {
    console.warn("New-request push is not configured: missing script properties.");
    return false;
  }
  try {
    const response = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/functions/v1/send-community-push", {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({
        action: "new_request",
        reader_name: String(readerName || "قارئ جديد").slice(0, 100),
        surah: String(surah || "غير محددة").slice(0, 100),
        request_id: String(requestId || "").slice(0, 100)
      }),
      headers: {
        apikey: DAA_SUPABASE_KEY,
        "x-new-request-secret": secret
      },
      muteHttpExceptions: true
    });
    const status = response.getResponseCode();
    if (status < 200 || status >= 300) {
      console.error("New-request notification failed: HTTP " + status + " " + response.getContentText().slice(0, 300));
      return false;
    }
    const result = JSON.parse(response.getContentText() || "{}");
    return !!result.success && Number(result.sent || 0) > 0;
  } catch (error) {
    console.error("New-request notification error: " + String(error));
    return false;
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  daaEnsureColumns_(sheet);
  let result;

  if (p.track) {
    result = daaTrackRequest_(sheet, String(p.track).trim());
  } else if (p.admin === "requests") {
    try {
      daaRequireAdmin_(p.access_token);
      result = {success:true, requests:daaListRequests_(sheet)};
    } catch (error) {
      result = {success:false, error:String(error && error.message || error), requests:[]};
    }
  } else {
    const rows = sheet.getDataRange().getValues();
    const totalRegistrations = Math.max(0, rows.length - 1);
    const excludedNames = ["عبدالرحمن احمد", "عبدو مكي", "احمد محمد مكي"];
    const validReaders = [];
    for (let i = 1; i < rows.length; i++) {
      const name = String(rows[i][1] || "").trim();
      if (name && !excludedNames.some(exc => name.includes(exc))) {
        validReaders.push({name, surah:rows[i][3], ayahFrom:rows[i][4], ayahTo:rows[i][5]});
      }
    }
    result = {totalCount:totalRegistrations, latestReaders:validReaders.slice(-3).reverse()};
  }

  if (p.callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(p.callback)) {
    return ContentService.createTextOutput(p.callback + "(" + JSON.stringify(result) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return daaJson_(result);
}

function daaTrackRequest_(sheet, requestId) {
  const rowNumber = daaFindRequestRow_(sheet, requestId);
  if (!rowNumber) return {success:true, found:false};
  const row = sheet.getRange(rowNumber, 1, 1, 21).getValues()[0];
  const status = String(row[11] || DAA_DEFAULT_STATUS);
  const reason = ["مرفوض", "مطلوب تعديل"].includes(status) ? String(row[16] || "") : "";
  const photoUrl = daaPublicMediaUrl_(String(row[8] || ""), "image");
  const audioUrl = daaPublicMediaUrl_(String(row[9] || ""), "audio");
  let history = [];
  try { history = JSON.parse(String(row[17] || "[]")); } catch (_) {}
  if (!Array.isArray(history) || !history.length) history = [{status:DAA_DEFAULT_STATUS, at:row[0] instanceof Date ? row[0].toISOString() : new Date().toISOString(), note:"تم استلام الطلب"}];
  return {
    success:true, found:true, requestId:String(row[10] || ""), name:String(row[1] || ""),
    surah:String(row[3] || ""), status, reason,
    photoUrl, audioUrl,
    photoUnavailable:Boolean(row[8]) && !photoUrl,
    audioUnavailable:Boolean(row[9]) && !audioUrl,
    scheduledAt:String(row[18] || ""), publishedUrl:String(row[19] || ""),
    publicNote:String(row[20] || ""), history,
    canReplace:status === "مرفوض" || status === "مطلوب تعديل",
    date:row[0] instanceof Date ? Utilities.formatDate(row[0], Session.getScriptTimeZone(), "yyyy/MM/dd") : String(row[0] || ""),
    updatedAt:row[13] instanceof Date ? Utilities.formatDate(row[13], Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm") : ""
  };
}

function daaListRequests_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, 22).getValues();
  return values.map((r, i) => {
    const photoUrl = daaPublicMediaUrl_(String(r[8] || ""), "image");
    const audioUrl = daaPublicMediaUrl_(String(r[9] || ""), "audio");
    return {
      row:i + 2, requestId:String(r[10] || ""), name:String(r[1] || ""),
      phone:String(r[2] || "").replace(/^'/, ""), surah:String(r[3] || ""),
      photoUrl, audioUrl,
      photoUnavailable:Boolean(r[8]) && !photoUrl,
      audioUnavailable:Boolean(r[9]) && !audioUrl,
      userId:String(r[15] || ""), status:String(r[11] || DAA_DEFAULT_STATUS), note:String(r[16] || ""),
      scheduledAt:String(r[18] || ""), publishedUrl:String(r[19] || ""), publicNote:String(r[20] || ""),
      date:r[0] instanceof Date ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm") : String(r[0] || ""),
      revisions:Number(r[14] || 0), archived:r[21] === true || String(r[21] || "").toLowerCase() === "true"
    };
  }).filter(r => r.requestId).reverse();
}
function daaRequireAdmin_(token) {
  if (!token) throw new Error("جلسة الإدارة غير موجودة. سجّل الدخول من جديد.");
  const headers = {apikey:DAA_SUPABASE_KEY, Authorization:"Bearer " + token};
  const userResponse = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/auth/v1/user", {method:"get", headers, muteHttpExceptions:true});
  if (userResponse.getResponseCode() !== 200) throw new Error("انتهت جلسة الدخول أو أنها غير صالحة.");
  const roleResponse = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/rest/v1/rpc/admin_check_access", {
    method:"post", contentType:"application/json", payload:"{}", headers, muteHttpExceptions:true
  });
  if (roleResponse.getResponseCode() !== 200) throw new Error("تعذر التحقق من صلاحية الإدارة.");
  const role = JSON.parse(roleResponse.getContentText() || "null");
  const allowed = Array.isArray(role) ? role[0] && role[0].allowed : role && role.allowed;
  if (!allowed) throw new Error("هذا الحساب غير مصرح له بإدارة طلبات التلاوات.");
  return JSON.parse(userResponse.getContentText() || "{}");
}

function daaSendApplicantNotification_(token, userId, status, note, requestId, adminUserId) {
  let body;
  const trackingUrl = "https://abdodaim14-ai.github.io/-/track.html?id=" + encodeURIComponent(requestId);
  if (status === "مرفوض") {
    body = "طلب التلاوة رقم " + requestId + " يحتاج إلى تعديل. السبب: " + (note || "يرجى مراجعة الملفات") + " افتح صفحة التتبع لاستبدال الصورة أو التسجيل: " + trackingUrl;
  } else if (status === "تم قبول الطلب" || status === "مقبول") {
    body = "تم قبول طلب التلاوة رقم " + requestId + "، شكرًا لمشاركتك. تابع صفحة التتبع: " + trackingUrl;
  } else {
    body = "تم تحديث حالة طلب التلاوة رقم " + requestId + " إلى: " + status + ". " + trackingUrl;
  }
  const headers = {apikey:DAA_SUPABASE_KEY,Authorization:"Bearer " + token};
  try {
    const response = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/rest/v1/platform_notifications", {
      method:"post", contentType:"application/json",
      payload:JSON.stringify({user_id:userId,actor_id:adminUserId,kind:"quran_request_status",message:body,is_read:false}),
      headers:Object.assign({},headers,{Prefer:"return=minimal"}),
      muteHttpExceptions:true
    });
    if (response.getResponseCode() >= 200 && response.getResponseCode() < 300) return true;
  } catch (_) {}
  // Fallback: keep a record in the existing administration notification center.
  try {
    const fallback = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/rest/v1/rpc/admin_send_notification", {
      method:"post", contentType:"application/json",
      payload:JSON.stringify({p_target_user_id:userId,p_title:"تحديث طلب التلاوة",p_body:body}),
      headers, muteHttpExceptions:true
    });
    return fallback.getResponseCode() >= 200 && fallback.getResponseCode() < 300;
  } catch (_) { return false; }
}


/**
 * يرسل إشعار Web Push لصاحب الطلب فقط.
 * يعتمد على Edge Function التي تتحقق من جلسة المدير وتستخدم مفاتيح VAPID المخزنة في أسرار Supabase.
 */
function daaSendApplicantPush_(accessToken, userId, status, note, requestId, publishedUrl, publicNote, scheduledAt) {
  if (!accessToken || !userId) return false;
  const trackingUrl = "https://abdodaim14-ai.github.io/-/track.html?id=" + encodeURIComponent(requestId);
  const messages = {
    "تم استلام الطلب": ["تم استلام تلاوتك", "وصلتنا تلاوتك بنجاح، وبدأت رحلتنا معًا. شكرًا لثقتك في داعم المواهب."],
    "تم قبول الطلب": ["مبروك! تم قبول تلاوتك", "تم قبول طلبك. ربنا يبارك في صوتك ويجعل تلاوتك أثرًا طيبًا."],
    "جاري تجهيز التلاوة": ["بدأ تجهيز تلاوتك", "بدأنا تجهيز تلاوتك بعناية. نسأل الله أن يكتب لك الأجر والقبول."],
    "جاري المونتاج والهندسة الصوتية": ["تلاوتك في مرحلة الهندسة الصوتية", "نعمل الآن على المونتاج والهندسة الصوتية لتخرج تلاوتك بأفضل صورة."],
    "تم تحديد موعد النشر": ["تم تحديد موعد نشر تلاوتك", "تم تحديد موعد نشر تلاوتك: " + (scheduledAt || "قريبًا") + ". استعد لمشاركة الخير."],
    "تم النشر": ["تلاوتك نُشرت الآن", "الحمد لله، تم نشر تلاوتك. اضغط على «مشاهدة المنشور» لفتحها."]
  };
  let item = messages[status] || ["تحديث طلب التلاوة", "تم تحديث حالة طلبك إلى: " + status + "."];
  let title = item[0];
  let body = item[1];
  if (status === "مرفوض" || status === "مطلوب تعديل") {
    title = "مطلوب تعديل في طلب التلاوة";
    body = "طلبك يحتاج إلى تعديل: " + (note || "راجع صفحة التتبع لمعرفة التفاصيل.");
  }
  if (publicNote) body += "\n\nرسالة من فريق داعم المواهب: " + publicNote;
  const targetUrl = status === "تم النشر" && /^https:\/\/\//i.test(publishedUrl || "")
    ? publishedUrl
    : trackingUrl;
  try {
    const response = UrlFetchApp.fetch(DAA_SUPABASE_URL + "/functions/v1/send-community-push", {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify({user_id:userId, title:title, body:body, url:targetUrl}),
      headers: {apikey:DAA_SUPABASE_KEY, Authorization:"Bearer " + accessToken},
      muteHttpExceptions: true
    });
    const code = response.getResponseCode();
    if (code >= 200 && code < 300) {
      const result = JSON.parse(response.getContentText() || "{}");
      return result.success === true && Number(result.sent || 0) > 0;
    }
    console.warn("Applicant push failed. HTTP " + code + ": " + response.getContentText().slice(0, 500));
    return false;
  } catch (error) {
    console.warn("Applicant push exception: " + String(error));
    return false;
  }
}

function daaFindRequestRow_(sheet, requestId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const ids = sheet.getRange(2, 11, lastRow - 1, 1).getDisplayValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]).trim() === requestId) return i + 2;
  return 0;
}
function daaEnsureColumns_(sheet) {
  const headers = ["رقم الطلب", "حالة الطلب", "ملاحظات داخلية للإدارة", "آخر تحديث", "مرات إعادة التقديم", "معرف حساب المتقدم", "سبب الرفض الظاهر للمتقدم", "سجل مراحل الطلب", "موعد النشر", "رابط التلاوة المنشورة", "ملاحظة ظاهرة للمتقدم", "مؤرشف من الطلبات الجديدة"];
  sheet.getRange(1, 11, 1, headers.length).setValues([headers]);
}
function daaGenerateRequestId_() {
  return "DAA-" + new Date().getFullYear() + "-" + Utilities.getUuid().replace(/-/g, "").slice(0, 12).toUpperCase();
}
function daaSaveBase64_(folder, data, mime, name) {
  const clean = String(data || "").replace(/^data:[^,]*,/, "").replace(/\s/g, "");
  if (!clean) throw new Error("الملف المرفق فارغ أو لم يصل إلى الخادم.");
  const contentType = String(mime || "application/octet-stream").toLowerCase().trim();
  if (!/^(image\/(jpeg|png|webp|heic|heif)|audio\/(mpeg|mp4|aac|wav|x-wav|ogg|webm|x-m4a|m4a))$/.test(contentType)) {
    throw new Error("نوع الملف غير مدعوم: " + contentType);
  }
  const extension = ({
    "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/heic":"heic","image/heif":"heif",
    "audio/mpeg":"mp3","audio/mp4":"m4a","audio/x-m4a":"m4a","audio/m4a":"m4a",
    "audio/aac":"aac","audio/wav":"wav","audio/x-wav":"wav","audio/ogg":"ogg","audio/webm":"webm"
  })[contentType] || "bin";
  const finalName = String(name || "media").replace(/\.[^.]+$/, "") + "." + extension;
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(clean), contentType, finalName));
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    if (file.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
      throw new Error("Google Drive لم يؤكد إتاحة الملف بالرابط.");
    }
  } catch (error) {
    try { file.setTrashed(true); } catch (_) {}
    throw new Error("تم استلام الملف لكن تعذر إتاحته للمشاهدة العامة في Google Drive. راجع إعدادات المشاركة أو سياسة المؤسسة: " + String(error && error.message || error));
  }
  return file;
}
function daaGetOrCreateFolder_(name) {
  const folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}
function daaPublicMediaUrl_(url, kind) {
  const match = String(url || "").match(/[-\w]{25,}/);
  if (!match) return "";
  const cache = CacheService.getScriptCache();
  const cacheKey = "daa_public_media_" + match[0];
  if (cache.get(cacheKey) !== "1") {
    try {
      const file = DriveApp.getFileById(match[0]);
      if (file.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      }
      if (file.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
        Logger.log("ملف Drive غير متاح للعامة: " + match[0]);
        return "";
      }
      cache.put(cacheKey, "1", 21600);
    } catch (error) {
      Logger.log("تعذر التحقق من صلاحية ملف Drive " + match[0] + ": " + error);
      return "";
    }
  }
  // Use browser-view URLs: Drive's download endpoint is not a reliable HTML5 audio stream.
  return kind === "image"
    ? "https://drive.google.com/uc?export=view&id=" + match[0]
    : "https://drive.google.com/file/d/" + match[0] + "/preview";
}
function daaDigits_(value) { return String(value || "").replace(/[^0-9]/g, ""); }
function daaJson_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}


/**
 * شغّل هذه الدالة مرة واحدة يدويًا من محرر Apps Script
 * لمنح المشروع صلاحية UrlFetchApp اللازمة للتحقق من جلسات الإدارة.
 */
function authorizeExternalRequests() {
  const response = UrlFetchApp.fetch("https://www.google.com/generate_204", {muteHttpExceptions:true});
  Logger.log("تم اختبار صلاحية UrlFetchApp. HTTP " + response.getResponseCode());
  return response.getResponseCode();
}

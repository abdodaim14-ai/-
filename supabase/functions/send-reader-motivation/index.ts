import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function loadVapidKeys() {
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!publicKey || !privateKey) throw new Error("Missing VAPID keys");

  const publicBytes = decodeBase64Url(publicKey);
  const privateBytes = decodeBase64Url(privateKey);
  if (publicBytes.length !== 65 || publicBytes[0] !== 4 || privateBytes.length !== 32) {
    throw new Error("Invalid VAPID key format");
  }

  return await webpush.importVapidKeys({
    publicKey: {
      kty: "EC", crv: "P-256",
      x: encodeBase64Url(publicBytes.slice(1, 33)),
      y: encodeBase64Url(publicBytes.slice(33, 65)),
      ext: true, key_ops: ["verify"],
    },
    privateKey: {
      kty: "EC", crv: "P-256",
      x: encodeBase64Url(publicBytes.slice(1, 33)),
      y: encodeBase64Url(publicBytes.slice(33, 65)),
      d: encodeBase64Url(privateBytes),
      ext: true, key_ops: ["sign"],
    },
  });
}

const encouragements = [
  {
    title: "لسه لصوتك أثر جميل",
    body: "لو عندك تلاوة جديدة، شاركها مع داعم المواهب. هنساعدك في تجهيزها ونشرها مجانًا، وخلي صوت القرآن يوصل لقلوب أكتر.",
  },
  {
    title: "ما تحرمناش من تلاوتك",
    body: "كل تلاوة صادقة ممكن تكون سبب في خير كبير. قدّم تلاوتك الجديدة، وخدمات التسجيل والهندسة والمونتاج والنشر مجانية.",
  },
  {
    title: "خطوة جديدة في رحلتك القرآنية",
    body: "راجع تسجيلاتك، واختار تلاوة تحب تشاركها. فريق داعم المواهب جاهز يساعدك مجانًا من أول التجهيز لحد النشر.",
  },
];

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const expectedSecret = Deno.env.get("MOTIVATION_CRON_SECRET");
    const providedSecret = req.headers.get("x-motivation-secret");
    if (!expectedSecret || !providedSecret || providedSecret !== expectedSecret) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("Missing Supabase service configuration");

    let body: { blocked_user_ids?: unknown };
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const blockedIds = new Set(
      Array.isArray(body.blocked_user_ids)
        ? body.blocked_user_ids.filter((id): id is string =>
            typeof id === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
          )
        : [],
    );

    const admin = createClient(supabaseUrl, serviceKey);
    const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

    const [{ data: subscriptions, error: subscriptionsError }, { data: recentEvents, error: eventsError }] =
      await Promise.all([
        admin.from("user_push_subscriptions")
          .select("id,user_id,endpoint,p256dh,auth_key")
          .limit(10000),
        admin.from("platform_member_events")
          .select("user_id")
          .eq("event_type", "quran_motivation_sent")
          .gte("created_at", cutoff)
          .limit(10000),
      ]);

    if (subscriptionsError) throw subscriptionsError;
    if (eventsError) throw eventsError;

    const recentlySent = new Set((recentEvents || []).map((event) => event.user_id));
    const eligible = (subscriptions || []).filter((sub) =>
      !blockedIds.has(sub.user_id) && !recentlySent.has(sub.user_id)
    );

    const byUser = new Map<string, typeof eligible>();
    for (const sub of eligible) {
      const group = byUser.get(sub.user_id) || [];
      group.push(sub);
      byUser.set(sub.user_id, group);
    }

    if (byUser.size === 0) {
      return json({ success: true, users_targeted: 0, sent: 0, failed: 0, skipped: blockedIds.size + recentlySent.size });
    }

    const subject = Deno.env.get("VAPID_SUBJECT");
    if (!subject) throw new Error("Missing VAPID_SUBJECT");
    const vapidKeys = await loadVapidKeys();
    const appServer = await webpush.ApplicationServer.new({ contactInformation: subject, vapidKeys });
    const message = encouragements[Math.floor(Date.now() / (24 * 60 * 60 * 1000)) % encouragements.length];

    let sent = 0;
    let failed = 0;
    const successfullyNotified: string[] = [];

    for (const [userId, userSubscriptions] of byUser.entries()) {
      let userSent = false;
      for (const sub of userSubscriptions) {
        try {
          const subscriber = appServer.subscribe({
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth_key },
          });
          await subscriber.pushTextMessage(JSON.stringify({
            title: message.title,
            body: message.body,
            url: "/-/index.html",
            tag: "daaem-reader-motivation",
          }), {});
          sent++;
          userSent = true;
        } catch (error) {
          failed++;
          if (error instanceof webpush.PushMessageError && error.isGone()) {
            await admin.from("user_push_subscriptions").delete().eq("id", sub.id);
          } else {
            console.error("Motivation push failed:", String(error));
          }
        }
      }
      if (userSent) successfullyNotified.push(userId);
    }

    if (successfullyNotified.length) {
      const { error: logError } = await admin.from("platform_member_events").insert(
        successfullyNotified.map((user_id) => ({
          user_id,
          event_type: "quran_motivation_sent",
          description: "تم إرسال رسالة تحفيزية مجدولة للقارئ.",
          metadata: { interval_days: 14, channel: "web_push" },
        })),
      );
      if (logError) console.error("Could not record motivation delivery:", logError);
    }

    return json({
      success: true,
      users_targeted: byUser.size,
      users_sent: successfullyNotified.length,
      sent,
      failed,
      skipped: blockedIds.size + recentlySent.size,
    });
  } catch (error) {
    console.error("Reader motivation function error:", error);
    return json({ error: "Motivation notification run failed" }, 500);
  }
});

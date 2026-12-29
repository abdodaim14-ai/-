
import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    "=",
  );

  return Uint8Array.from(
    atob(padded),
    (char) => char.charCodeAt(0),
  );
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function loadVapidKeys() {
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");

  if (!publicKey || !privateKey) {
    throw new Error("Missing VAPID keys");
  }

  const publicBytes = decodeBase64Url(publicKey);
  const privateBytes = decodeBase64Url(privateKey);

  if (
    publicBytes.length !== 65 ||
    publicBytes[0] !== 4 ||
    privateBytes.length !== 32
  ) {
    throw new Error("Invalid VAPID key format");
  }

  const x = encodeBase64Url(publicBytes.slice(1, 33));
  const y = encodeBase64Url(publicBytes.slice(33, 65));
  const d = encodeBase64Url(privateBytes);

  return await webpush.importVapidKeys({
    publicKey: {
      kty: "EC",
      crv: "P-256",
      x,
      y,
      ext: true,
      key_ops: ["verify"],
    },
    privateKey: {
      kty: "EC",
      crv: "P-256",
      x,
      y,
      d,
      ext: true,
      key_ops: ["sign"],
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    // Trusted Apps Script request path. It must run before user-JWT validation because
    // a public reader submitting a form has no administrator session.
    let incomingBody: any = null;
    try { incomingBody = await req.clone().json(); } catch { /* handled by regular path */ }
    if (incomingBody?.action === "new_request") {
      const expectedSecret = Deno.env.get("DAA_NEW_REQUEST_SECRET");
      const suppliedSecret = req.headers.get("x-new-request-secret") || "";
      const adminUserId = Deno.env.get("DAA_ADMIN_USER_ID") || "";
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (!expectedSecret || !adminUserId || !supabaseUrl || !serviceKey || suppliedSecret !== expectedSecret) {
        return json({ error: "Unauthorized server notification" }, 401);
      }
      const admin = createClient(supabaseUrl, serviceKey);
      const { data: subscriptions, error: subError } = await admin
        .from("user_push_subscriptions")
        .select("id,user_id,endpoint,p256dh,auth_key")
        .eq("user_id", adminUserId);
      if (subError) return json({ error: "Could not load admin subscriptions" }, 500);
      if (!subscriptions?.length) return json({ success: true, sent: 0, failed: 0, reason: "admin_not_subscribed" });
      const subject = Deno.env.get("VAPID_SUBJECT");
      if (!subject) throw new Error("Missing VAPID_SUBJECT");
      const vapidKeys = await loadVapidKeys();
      const appServer = await webpush.ApplicationServer.new({ contactInformation: subject, vapidKeys });
      const readerName = String(incomingBody.reader_name || "قارئ جديد").trim().slice(0, 100);
      const surah = String(incomingBody.surah || "غير محددة").trim().slice(0, 100);
      const requestId = String(incomingBody.request_id || "").trim().slice(0, 100);
      let sent = 0, failed = 0;
      for (const sub of subscriptions) {
        try {
          const subscriber = appServer.subscribe({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth_key } });
          await subscriber.pushTextMessage(JSON.stringify({
            title: "طلب تلاوة جديد",
            body: readerName + " أرسل طلبًا جديدًا لسورة " + surah + " (رقم " + requestId + ").",
            url: "/-/admin.html",
            tag: "daaem-new-quran-request-" + requestId,
          }), {});
          sent++;
        } catch (error) {
          failed++;
          if (error instanceof webpush.PushMessageError && error.isGone()) {
            await admin.from("user_push_subscriptions").delete().eq("id", sub.id);
          } else console.error("Admin new-request push failed:", String(error));
        }
      }
      return json({ success: true, sent, failed });
    }

    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceKey) {
      throw new Error("Missing Supabase environment variables");
    }

    // Verify the user's access token.
    const accessToken = authHeader
      .replace(/^Bearer\s+/i, "")
      .trim();

    if (!accessToken) {
      return json({ error: "Missing access token" }, 401);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });

    const { data: authData, error: authError } =
      await authClient.auth.getUser(accessToken);

    if (authError || !authData.user) {
      console.error("User verification failed:", authError?.message);
      return json({ error: "Invalid user" }, 401);
    }

    const body = incomingBody;
    if (!body) return json({ error: "Invalid JSON body" }, 400);

    const admin = createClient(supabaseUrl, serviceKey);

    let recipientIds: string[] = [];
    let notificationTitle = "رسالة جديدة";
    let notificationBody = "وصلك رسالة جديدة في مجتمع داعم المواهب";
    let notificationUrl = "/-/messages.html";

    if (typeof body?.message_id === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.message_id)) {
      const messageId = body.message_id;
      const { data: message, error: messageError } = await admin
        .from("messages")
        .select("id, sender_id, conversation_id")
        .eq("id", messageId)
        .single();

      if (messageError || !message) return json({ error: "Message not found" }, 404);
      if (message.sender_id !== authData.user.id) return json({ error: "Forbidden" }, 403);

      const { data: members, error: membersError } = await admin
        .from("conversation_members")
        .select("user_id")
        .eq("conversation_id", message.conversation_id);

      if (membersError || !members) {
        console.error("Members lookup failed:", membersError);
        return json({ error: "Could not verify members" }, 500);
      }
      if (!members.some((member) => member.user_id === authData.user.id)) {
        return json({ error: "Not a conversation member" }, 403);
      }

      recipientIds = [...new Set(
        members.map((member) => member.user_id).filter((id) => id !== authData.user.id),
      )];
    } else if (typeof body?.user_id === "string" &&
               /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.user_id) &&
               typeof body?.title === "string" &&
               typeof body?.body === "string") {
      // Custom applicant notifications are restricted to verified platform admins.
      const { data: adminAccess, error: adminAccessError } =
        await authClient.rpc("admin_check_access");
      if (adminAccessError || !adminAccess?.allowed) {
        return json({ error: "Admin access required" }, 403);
      }

      const targetId = body.user_id;
      const { data: target, error: targetError } = await admin
        .from("profiles")
        .select("id")
        .eq("id", targetId)
        .maybeSingle();
      if (targetError || !target) return json({ error: "Recipient not found" }, 404);

      recipientIds = [targetId];
      notificationTitle = String(body.title).trim().slice(0, 120) || "تحديث طلب التلاوة";
      notificationBody = String(body.body).trim().slice(0, 1800);
      try {
        const candidate = new URL(String(body.url || "/-/track.html"), "https://abdodaim14-ai.github.io");
        const isInternal = candidate.origin === "https://abdodaim14-ai.github.io" &&
          candidate.pathname.startsWith("/-/");
        const isExternalHttps = candidate.protocol === "https:" &&
          !candidate.username && !candidate.password &&
          candidate.origin !== "https://abdodaim14-ai.github.io";
        if (!isInternal && !isExternalHttps) {
          return json({ error: "Invalid notification URL" }, 400);
        }
        // Internal URLs stay relative to the PWA; publication URLs may open an external HTTPS destination.
        notificationUrl = isInternal ? candidate.pathname + candidate.search : candidate.href;
      } catch {
        return json({ error: "Invalid notification URL" }, 400);
      }
    } else {
      return json({ error: "Invalid notification request" }, 400);
    }

    if (recipientIds.length === 0) {
      return json({ success: true, sent: 0, failed: 0, removed: 0 });
    }

    // Load recipients' push subscriptions.
    const { data: subscriptions, error: subError } =
      await admin
        .from("user_push_subscriptions")
        .select("id, user_id, endpoint, p256dh, auth_key")
        .in("user_id", recipientIds);

    if (subError) {
      console.error("Subscription lookup failed:", subError);
      return json({ error: "Could not load subscriptions" }, 500);
    }

    if (!subscriptions || subscriptions.length === 0) {
      return json({ success: true, sent: 0, failed: 0 });
    }

    const subject = Deno.env.get("VAPID_SUBJECT");

    if (!subject) {
      throw new Error("Missing VAPID_SUBJECT");
    }

    const vapidKeys = await loadVapidKeys();

    const appServer = await webpush.ApplicationServer.new({
      contactInformation: subject,
      vapidKeys,
    });

    let sent = 0;
    let failed = 0;
    let removed = 0;

    // Send notifications.
    for (const sub of subscriptions) {
      try {
        const subscriber = appServer.subscribe({
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth_key,
          },
        });

        await subscriber.pushTextMessage(
          JSON.stringify({
            title: notificationTitle,
            body: notificationBody,
            url: notificationUrl,
            actions: notificationUrl.startsWith("https://") && !notificationUrl.startsWith("https://abdodaim14-ai.github.io/")
              ? [{ action: "open-publication", title: "مشاهدة المنشور" }]
              : [],
            tag: "daaem-platform-notification",
          }),
          {},
        );

        sent++;
      } catch (error) {
        failed++;

        if (
          error instanceof webpush.PushMessageError &&
          error.isGone()
        ) {
          const { error: deleteError } = await admin
            .from("user_push_subscriptions")
            .delete()
            .eq("id", sub.id);

          if (!deleteError) {
            removed++;
          }
        } else {
          console.error(
            "Push delivery failed:",
            String(error),
          );
        }
      }
    }

    return json({
      success: true,
      sent,
      failed,
      removed,
    });

  } catch (error) {
    console.error("Push function error:", error);

    return json({
      error: "Notification sending failed",
    }, 500);
  }
});

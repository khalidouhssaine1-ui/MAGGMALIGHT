/* ============================================
   MAGGMALIGHT — Form email delivery (Brevo via Vercel serverless function)
   The Brevo API key stays server-side in Vercel env vars (BREVO_API_KEY),
   never exposed in the browser. Forms POST to /api/send-mail.
   ============================================ */
window.sendMaggmaForm = function (fields, subject) {
  return fetch("/api/send-mail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      subject: subject || "Nouveau message — MAGGMALIGHT",
      fields: fields || {}
    })
  }).then(function (r) {
    return r.json().catch(function () { return { success: false, error: "HTTP " + r.status }; });
  }).then(function (data) {
    // fetch() does NOT reject on HTTP 4xx/5xx — check the payload explicitly
    if (!data || String(data.success) !== "true") {
      throw new Error((data && (data.error || data.message)) || "send failed");
    }
    return data;
  });
};

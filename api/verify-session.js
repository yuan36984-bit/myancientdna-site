/* Verifies a Stripe Checkout session for the $9.99 Ancient Ancestry Report
   before the calculator page unlocks the instant-download report.
   Requires env var STRIPE_SECRET_KEY in Vercel (never in code). */
"use strict";

var EXPECTED_AMOUNT = 999; /* US$9.99 in cents */
var EXPECTED_CURRENCY = "usd";

function mapCustomFields(session) {
  var out = { ancestry_mix: null, haplogroup: null, cover_name: null };
  var fields = (session && session.custom_fields) || [];
  fields.forEach(function (f) {
    var label = ((f.label && f.label.custom) || f.key || "").toLowerCase();
    var value = f.text && typeof f.text.value === "string" ? f.text.value : null;
    if (!value) return;
    if (label.indexOf("ancestry") !== -1 || label.indexOf("mix") !== -1) out.ancestry_mix = value;
    else if (label.indexOf("haplogroup") !== -1) out.haplogroup = value;
    else if (label.indexOf("cover") !== -1 || label.indexOf("name") !== -1) out.cover_name = value;
  });
  return out;
}

/* Pure check, unit-testable without network. */
function verifySessionData(session) {
  if (!session || typeof session !== "object") return { paid: false, reason: "invalid_session" };
  if (session.payment_status !== "paid") return { paid: false, reason: "not_paid" };
  if (session.amount_total !== EXPECTED_AMOUNT) return { paid: false, reason: "amount_mismatch" };
  if (String(session.currency || "").toLowerCase() !== EXPECTED_CURRENCY)
    return { paid: false, reason: "currency_mismatch" };
  return { paid: true, custom_fields: mapCustomFields(session) };
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  var sessionId = (req.query && req.query.session_id) || "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    return res.status(400).json({ paid: false, reason: "invalid_session" });
  }
  var key = process.env.STRIPE_SECRET_KEY;
  if (!key) return res.status(503).json({ paid: false, reason: "missing_key" });
  try {
    var r = await fetch(
      "https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(sessionId),
      { headers: { Authorization: "Bearer " + key } }
    );
    if (!r.ok) return res.status(502).json({ paid: false, reason: "stripe_error" });
    var session = await r.json();
    return res.status(200).json(verifySessionData(session));
  } catch (e) {
    return res.status(502).json({ paid: false, reason: "stripe_error" });
  }
}

module.exports = handler;
module.exports.verifySessionData = verifySessionData;
module.exports.mapCustomFields = mapCustomFields;

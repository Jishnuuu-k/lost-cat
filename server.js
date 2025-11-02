require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const fetch = require('node-fetch');
const Ping = require('./models/Ping');
const Cat = require('./models/Cat');

const app = express();
app.set('trust proxy', true); // important for correct IP
app.use(express.json());

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

// Helper to extract client IP
function getClientIp(req) {
  return (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0];
}

// Lookup IP -> location (free API)
async function ipGeo(ip) {
  try {
    const r = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,regionName,city,lat,lon`);
    const data = await r.json();
    if (data.status === 'success') return data;
  } catch (e) {}
  return null;
}

// Send email using Resend
async function sendEmail({ to, subject, text }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject,
      text
    })
  });
  return res.ok;
}

// MAIN route: /ping/:catId
app.get('/ping/:catId', async (req, res) => {
  try {
    const catId = req.params.catId;
    const ip = getClientIp(req);
    const agent = req.get('user-agent') || '';
    const cat = await Cat.findOne({ catId });
    const email = (cat && cat.ownerEmail) || process.env.OWNER_EMAIL;
    const phone = (cat && cat.ownerPhone) || process.env.OWNER_PHONE;

    const geo = await ipGeo(ip);
    await Ping.create({ catId, ip, ipGeo: geo, userAgent: agent });

    const msg = [
      `🐾 Cat QR scanned!`,
      `Cat ID: ${catId}`,
      `Time: ${new Date().toLocaleString()}`,
      `IP: ${ip}`,
      geo ? `Approx: ${geo.city}, ${geo.regionName}, ${geo.country}` : '',
      geo ? `Map: https://maps.google.com/?q=${geo.lat},${geo.lon}` : '',
      `Agent: ${agent}`
    ].filter(Boolean).join('\n');

    if (email) await sendEmail({ to: email, subject: `Your cat tag was scanned (${catId})`, text: msg });

    res.send(`
      <div style="font-family:Arial;padding:20px;text-align:center">
        <h2>🐱 Owner notified automatically!</h2>
        <p>The owner has been alerted via email.</p>
        <p>Please call <b>${phone}</b> to help return the cat.</p>
      </div>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error occurred');
  }
});

app.listen(process.env.PORT || 3000, () => console.log("🚀 Server running"));

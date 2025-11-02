const mongoose = require('mongoose');

const PingSchema = new mongoose.Schema({
  catId: { type: String, required: true, index: true },
  ip: String,
  ipGeo: Object,
  userAgent: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Ping || mongoose.model('Ping', PingSchema);

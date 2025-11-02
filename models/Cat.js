const mongoose = require('mongoose');

const CatSchema = new mongoose.Schema({
  catId: { type: String, required: true, unique: true },
  name: String,
  ownerName: String,
  ownerEmail: String,
  ownerPhone: String
});

module.exports = mongoose.models.Cat || mongoose.model('Cat', CatSchema);

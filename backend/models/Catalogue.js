const mongoose = require('mongoose');

const CatalogueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  brand_name: { type: String, required: true },
  file_url: { type: String, required: true },
  file_name: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Catalogue', CatalogueSchema);

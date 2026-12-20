const mongoose = require('mongoose');

const CATEGORIES = [
  'Electronics', 'Books & Notes', 'Wallets & Cards', 'Keys', 'Bags',
  'Clothing', 'Accessories', 'Documents', 'Other'
];

const STATUSES = ['Open', 'Claim Pending', 'Approved', 'Returned', 'Rejected', 'Closed'];

// One model for lost and found reports; `type` tells them apart.
const itemSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ['lost', 'found'], required: true, index: true },
    itemName: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    dateOfEvent: { type: Date, required: true, index: true },
    timeOfEvent: { type: String, trim: true },
    location: { type: String, required: true, trim: true, index: true },
    department: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    imageUrl: { type: String, default: null },
    contactInfo: { type: String, trim: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reporterStudentId: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: 'Open', index: true },
    adminRemarks: { type: String, trim: true }
  },
  { timestamps: true }
);

itemSchema.index({ itemName: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Item', itemSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;

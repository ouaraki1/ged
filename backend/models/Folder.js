const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  data: Buffer,
  mimetype: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  tags: [String], // كلمات مفتاحية
  status: {
    type: String,
    enum: ["archive", "courent", "stable", "other"], // يمكن إضافة المزيد
    default: "courent"
  },
  sharedWith: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      type: { 
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
      }
    }
  ]
});

const FolderSchema = new mongoose.Schema({
  name: String,
  files: [FileSchema],
  subfolders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Folder' }],
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sharedWith: [   // نفس نظام المشاركة للمجلدات
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      type: { 
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
      }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Folder', FolderSchema);

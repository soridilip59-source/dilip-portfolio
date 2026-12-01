import mongoose from 'mongoose'

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    heroVideoUrl: { type: String, default: '', trim: true },
    heroVideoOpacity: { type: Number, default: 0.25, min: 0.05, max: 0.8 },
  },
  { timestamps: true }
)

export default mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', SiteSettingsSchema)

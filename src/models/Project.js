import mongoose from 'mongoose'

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    technologies: { type: [String], default: [] },
    github: { type: String, default: '', trim: true },
    live: { type: String, default: '', trim: true },
    image: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Planned', 'In Development', 'Completed'],
      default: 'In Development',
    },
    featured: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.models.Project || mongoose.model('Project', ProjectSchema)

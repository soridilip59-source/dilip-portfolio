import './globals.css'

export const metadata = {
  title: 'Dilip Kumar Sori | Full-Stack Developer',
  description:
    'Personal portfolio of Dilip Kumar Sori — Full-Stack Developer with interest in AI/ML. Showcasing projects, skills, and experience.',
  keywords: [
    'Dilip Kumar Sori',
    'Full Stack Developer',
    'React',
    'Next.js',
    'Node.js',
    'AI ML',
    'Portfolio',
  ],
  openGraph: {
    title: 'Dilip Kumar Sori | Full-Stack Developer',
    description:
      'Explore Dilip Kumar Sori\'s portfolio — projects, skills, experience, and contact.',
    type: 'website',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}

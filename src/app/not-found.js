import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#EDEDED] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-[#A3E635] text-sm font-medium tracking-widest uppercase mb-2">
        404 Error
      </p>
      <h1 className="text-4xl md:text-5xl font-bold mb-4">Page Not Found</h1>
      <p className="text-[#9CA3AF] text-sm max-w-md mb-8">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-[#A3E635] text-black font-semibold rounded-lg hover:bg-[#84cc16] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] text-sm"
      >
        Back to Home
      </Link>
    </div>
  )
}

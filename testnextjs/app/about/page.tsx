function AboutPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl shadow-gray-200/60 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900">About me</h1>
        <p className="mt-2 text-gray-600">
          Hi, I am a developer passionate about creating amazing web
          experiences.
        </p>

        <ul className="mt-8 space-y-4 text-sm text-gray-600">
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
              ✓
            </span>
            Building UIs with React &amp; Next.js
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
              ✓
            </span>
            Styling with Tailwind CSS
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
              ✓
            </span>
            Always learning something new
          </li>
        </ul>
      </div>
    </main>
  );
}

export default AboutPage;

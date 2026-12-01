import Link from "next/link";

const quickLinks = [
  { href: "/about", label: "About" },
  { href: "/Products", label: "Products" },
  { href: "/counter", label: "Counter" },
  { href: "/myfavorite", label: "My Favorite" },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 text-center shadow-xl shadow-gray-200/60 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 text-2xl font-bold text-white shadow-md shadow-blue-500/25">
          P
        </div>
        <h1 className="mt-6 text-2xl font-bold text-gray-900">
          Welcome to Project Management
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          This is a simple Next.js application with Tailwind CSS. Use the menu
          above or the shortcuts below to explore.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

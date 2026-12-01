const favoriteGames = ["valorant", "Game 2", "Game 3"];

function MyFavoritePage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl shadow-gray-200/60 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900">My Favourite</h1>
        <p className="mt-2 text-gray-600">
          This is the content for my favourite page.
        </p>

        <h2 className="mt-8 text-lg font-semibold text-gray-900">
          My Favorite games
        </h2>
        <ul className="mt-4 space-y-3">
          {favoriteGames.map((game) => (
            <li
              key={game}
              className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 transition hover:border-blue-300 hover:bg-blue-50/50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm">
                🎮
              </span>
              <span className="font-medium text-blue-500">{game}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default MyFavoritePage;

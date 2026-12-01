import Counter from "../components/Counter";

function CounterPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-8 text-center shadow-xl shadow-gray-200/60 dark:shadow-gray-900/40 sm:p-10">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Counter</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">กดปุ่มเพื่อเพิ่มจำนวนครั้ง</p>
        <div className="mt-8">
          <Counter />
        </div>
      </div>
    </main>
  );
}

export default CounterPage;

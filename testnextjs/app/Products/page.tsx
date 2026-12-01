type Product = {
  id: number;
  name: string;
  price: number;
};

async function getProducts(): Promise<Product[]> {
  return [
    { id: 1, name: "valorant id 01", price: 1000 },
    { id: 2, name: "valorant id 02", price: 2020 },
    { id: 3, name: "valorant id 03", price: 3011 },
  ];
}

import Image from "next/image";

async function ProductsPage() {
  const products = await getProducts();
  return (
    <main className="flex-1 bg-gray-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900">รายการสินค้า</h1>
        <p className="mt-1 text-sm text-gray-500">
          รายการสินค้าทั้งหมดที่มีในร้านค้า
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="overflow-hidden rounded-2xl bg-white shadow-md shadow-gray-200/60 transition hover:shadow-lg"
            >
              <Image
                src="/valorant.jpg"
                alt={product.name}
                width={1200}
                height={675}
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                  {/* <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-500">
                    {product.id}
                  </div> */}
                <h2 className="mt-4 text-lg font-semibold text-gray-900">
                  {product.name}
                </h2>
                <p className="mt-2 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-lg font-bold text-transparent">
                  ${product.price.toFixed(2)}
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-blue-500/25 transition hover:from-blue-600 hover:to-indigo-600"
                >
                  <CartIcon />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function CartIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
      />
    </svg>
  );
}

export default ProductsPage;

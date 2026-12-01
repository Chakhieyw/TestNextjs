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
import BuyButton from "../components/BuyButton";
import AddToCartButton from "../components/AddToCartButton";
import UserGames from "../components/UserGames";

async function ProductsPage() {
  const products = await getProducts();
  return (
    <main className="flex-1 bg-gray-50 dark:bg-gray-950 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">รายการสินค้า</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          รายการสินค้าทั้งหมดที่มีในร้านค้า
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-md shadow-gray-200/60 dark:shadow-gray-900/40 transition hover:shadow-lg"
            >
              <Image
                src="/valorant.jpg"
                alt={product.name}
                width={1200}
                height={675}
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                {/* <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10 font-bold text-blue-500">
                    {product.id}
                  </div> */}
                <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {product.name}
                </h2>
                <p className="mt-2 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-lg font-bold text-transparent">
                  ${product.price.toFixed(2)}
                </p>
                <AddToCartButton product={product} />
                {/* <BuyButton product={product} /> */}
              </div>
            </div>
          ))}
        </div>

        <UserGames />
      </div>
    </main>
  );
}

export default ProductsPage;

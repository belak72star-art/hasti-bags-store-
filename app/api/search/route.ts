import { NextRequest } from "next/server";
import { getCatalog } from "@/lib/store-data";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().toLocaleLowerCase("fa");
  if (query.length < 2) return Response.json({ products: [] });
  const catalog = await getCatalog();
  const results = catalog.filter((product) => [product.name, product.englishName, product.category, product.description, product.collection]
    .join(" ").toLocaleLowerCase("fa").includes(query)).slice(0, 6);
  return Response.json({ products: results.map(({ id, slug, name, englishName, price, image, category, totalStock }) => ({ id, slug, name, englishName, price, image, category, totalStock })) });
}

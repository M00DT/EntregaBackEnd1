import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class ProductManager {
  constructor() {
    this.path = path.join(__dirname, "..", "data", "products.json");
    const dirPath = path.dirname(this.path);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
    if (!fs.existsSync(this.path)) fs.writeFileSync(this.path, "[]");
  }

  async getProducts() {
    try {
      const data = await fs.promises.readFile(this.path, "utf-8");
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(p => p.id === id) || null;
  }

  async addProduct(product) {
    const products = await this.getProducts();

    if (!product.title || !product.description || product.price == null || !product.code || product.stock == null) {
      return { error: "Faltan campos obligatorios: title, description, price, code, stock" };
    }

    if (products.find(p => p.code === product.code)) {
      return { error: `El código ${product.code} ya existe` };
    }

    const newProduct = {
      id: products.length ? products[products.length - 1].id + 1 : 1,
      title: product.title,
      description: product.description,
      price: Number(product.price),
      code: product.code,
      stock: Number(product.stock),
      status: product.status ?? true,
      category: product.category ?? "General",
      thumbnails: Array.isArray(product.thumbnails) ? product.thumbnails : []
    };

    products.push(newProduct);
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
    return newProduct;
  }

  async updateProduct(id, updatedFields) {
    const products = await this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return { error: `Producto con id ${id} no encontrado` };

    delete updatedFields.id;
    products[index] = { ...products[index], ...updatedFields };
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
    return products[index];
  }

  async deleteProduct(id) {
    const products = await this.getProducts();
    const newProducts = products.filter(p => p.id !== id);
    if (newProducts.length === products.length) return false;
    await fs.promises.writeFile(this.path, JSON.stringify(newProducts, null, 2));
    return true;
  }
}

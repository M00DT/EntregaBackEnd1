import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class CartManager {
  constructor() {
    this.path = path.join(__dirname, "..", "data", "carts.json");
    const dirPath = path.dirname(this.path);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
    if (!fs.existsSync(this.path)) fs.writeFileSync(this.path, "[]");
  }

  async getCarts() {
    try {
      const data = await fs.promises.readFile(this.path, "utf-8");
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async createCart() {
    const carts = await this.getCarts();
    const newCart = {
      id: carts.length ? carts[carts.length - 1].id + 1 : 1,
      products: []
    };
    carts.push(newCart);
    await fs.promises.writeFile(this.path, JSON.stringify(carts, null, 2));
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.getCarts();
    return carts.find(c => c.id === id) || null;
  }

  async addProductToCart(cartId, productId, quantity = 1) {
    const carts = await this.getCarts();
    const cart = carts.find(c => c.id === cartId);
    if (!cart) return null;

    const idx = cart.products.findIndex(p => p.product === productId);
    if (idx !== -1) {
      cart.products[idx].quantity += quantity;
    } else {
      cart.products.push({ product: productId, quantity });
    }
    await fs.promises.writeFile(this.path, JSON.stringify(carts, null, 2));
    return cart;
  }

  async deleteProductFromCart(cartId, productId) {
    const carts = await this.getCarts();
    const cart = carts.find(c => c.id === cartId);
    if (!cart) return false;
    const before = cart.products.length;
    cart.products = cart.products.filter(p => p.product !== productId);
    if (cart.products.length === before) return false;
    await fs.promises.writeFile(this.path, JSON.stringify(carts, null, 2));
    return true;
  }

  async deleteCart(id) {
    const carts = await this.getCarts();
    const newCarts = carts.filter(c => c.id !== id);
    if (newCarts.length === carts.length) return false;
    await fs.promises.writeFile(this.path, JSON.stringify(newCarts, null, 2));
    return true;
  }
}

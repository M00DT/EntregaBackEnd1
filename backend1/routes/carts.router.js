import { Router } from "express";
import CartManager from "../managers/CartManager.js";

const router = Router();
const cartManager = new CartManager();

// Crear carrito
router.post("/", async (req, res) => {
  try {
    const newCart = await cartManager.createCart();
    res.status(201).json({ message: "Carrito creado correctamente", cart: newCart });
  } catch (error) {
    res.status(500).json({ error: "Error al crear el carrito" });
  }
});

// Obtener carrito por ID
router.get("/:cid", async (req, res) => {
  const cid = parseInt(req.params.cid);
  const cart = await cartManager.getCartById(cid);
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
  res.json(cart);
});

// Agregar producto a carrito
router.post("/:cid/products/:pid", async (req, res) => {
  const cid = parseInt(req.params.cid);
  const pid = parseInt(req.params.pid);
  const quantity = Number(req.body?.quantity ?? 1);
  const updated = await cartManager.addProductToCart(cid, pid, quantity);
  if (!updated) return res.status(404).json({ error: "Carrito no encontrado" });
  res.json({ message: "Producto agregado al carrito correctamente", cart: updated });
});

// Eliminar producto de carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  const cid = parseInt(req.params.cid);
  const pid = parseInt(req.params.pid);
  const ok = await cartManager.deleteProductFromCart(cid, pid);
  if (!ok) return res.status(404).json({ error: "Carrito o producto no encontrado" });
  res.json({ message: `Producto ${pid} eliminado del carrito ${cid}` });
});

// Eliminar carrito
router.delete("/:cid", async (req, res) => {
  const cid = parseInt(req.params.cid);
  const ok = await cartManager.deleteCart(cid);
  if (!ok) return res.status(404).json({ error: "Carrito no encontrado" });
  res.json({ message: `Carrito ${cid} eliminado` });
});

export default router;

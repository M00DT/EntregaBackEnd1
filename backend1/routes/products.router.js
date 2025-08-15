import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const productManager = new ProductManager();

// GET all
router.get("/", async (req, res) => {
  const products = await productManager.getProducts();
  res.json(products);
});

// GET by id
router.get("/:pid", async (req, res) => {
  const pid = parseInt(req.params.pid);
  const product = await productManager.getProductById(pid);
  if (!product) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(product);
});

// POST create
router.post("/", async (req, res) => {
  const io = req.app.get("io");
  const result = await productManager.addProduct(req.body);
  if (result?.error) return res.status(400).json(result);
  // Emitir actualización
  io.emit("updateProducts", await productManager.getProducts());
  res.status(201).json(result);
});

// PUT update
router.put("/:pid", async (req, res) => {
  const pid = parseInt(req.params.pid);
  const updated = await productManager.updateProduct(pid, req.body);
  if (updated?.error) return res.status(404).json(updated);
  res.json(updated);
});

// DELETE
router.delete("/:pid", async (req, res) => {
  const io = req.app.get("io");
  const pid = parseInt(req.params.pid);
  const ok = await productManager.deleteProduct(pid);
  if (!ok) return res.status(404).json({ error: "Producto no encontrado" });
  // Emitir actualización
  io.emit("updateProducts", await productManager.getProducts());
  res.json({ message: `Producto ${pid} eliminado` });
});

export default router;

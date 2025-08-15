import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const productManager = new ProductManager();

router.get("/", async (req, res) => {
  const productos = await productManager.getProducts();
  res.render("home", { title: "Home", productos });
});

router.get("/realtimeproducts", async (req, res) => {
  const productos = await productManager.getProducts();
  res.render("realTimeProducts", { title: "Productos en tiempo real", productos });
});

export default router;

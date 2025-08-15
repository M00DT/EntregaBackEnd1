import express from "express";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import { engine } from "express-handlebars";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import http from "http";
import ProductManager from "./managers/ProductManager.js";

const PORT = process.env.PORT || 8080;
const app = express();

// __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// HTTP server + Socket.IO
const httpServer = http.createServer(app);
const io = new Server(httpServer);

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Make io available in routes
app.set("io", io);

// Routers
app.use("/", viewsRouter);
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Realtime: emit product list on socket connection
const productManager = new ProductManager();

io.on("connection", async (socket) => {
  console.log("🟢 Cliente conectado");
  socket.emit("updateProducts", await productManager.getProducts());

  socket.on("disconnect", () => {
    console.log("🔴 Cliente desconectado");
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

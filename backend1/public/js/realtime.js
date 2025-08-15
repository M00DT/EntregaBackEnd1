const socket = io();

const list = document.getElementById("productList");
const addForm = document.getElementById("addForm");
const deleteForm = document.getElementById("deleteForm");

socket.on("updateProducts", (products) => {
  list.innerHTML = "";
  if (!products.length) {
    const li = document.createElement("li");
    li.textContent = "No hay productos todavía.";
    list.appendChild(li);
    return;
  }
  products.forEach(p => {
    const li = document.createElement("li");
    li.dataset.id = p.id;
    li.innerHTML = `<strong>#${p.id} ${p.title}</strong> — $${p.price} — stock: ${p.stock}`;
    list.appendChild(li);
  });
});

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(addForm);
  const payload = Object.fromEntries(formData.entries());
  // Convert numbers
  payload.price = Number(payload.price);
  payload.stock = Number(payload.stock);

  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json();
    alert(err.error || "Error al crear producto");
    return;
  }
  addForm.reset();
});

deleteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = Number(new FormData(deleteForm).get("id"));
  const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json();
    alert(err.error || "Error al eliminar producto");
    return;
  }
  deleteForm.reset();
});

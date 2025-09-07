// ejercicio-03/index.js
import express from "express";

const app = express();
app.use(express.json());

// Estructura en memoria
// { id, nombre, completada }
let nextId = 1;
const tareas = [];

const nombreValido = (s) => typeof s === "string" && s.trim().length > 0;
const boolFrom = (v) => (typeof v === "boolean" ? v : String(v).toLowerCase() === "true");
const existeNombre = (nombre, excluirId = null) => {
  const n = nombre.trim().toLowerCase();
  return tareas.some(t => t.nombre.trim().toLowerCase() === n && t.id !== excluirId);
};

// CREATE
app.post("/tareas", (req, res) => {
  const { nombre, completada } = req.body || {};

  if (!nombreValido(nombre)) {
    return res.status(400).json({ ok: false, msg: "nombre requerido (string no vacío)" });
  }
  if (existeNombre(nombre)) {
    return res.status(409).json({ ok: false, msg: "ya existe una tarea con ese nombre" });
  }

  const tarea = {
    id: nextId++,
    nombre: nombre.trim(),
    completada: completada === undefined ? false : boolFrom(completada),
  };
  tareas.push(tarea);
  res.status(201).json({ ok: true, id: tarea.id });
});

// READ ALL (con filtro ?completada=true|false)
app.get("/tareas", (req, res) => {
  const { completada } = req.query;

  let data = tareas;
  if (completada !== undefined) {
    const target = boolFrom(completada);
    data = tareas.filter(t => t.completada === target);
  }

  res.json(data);
});

// READ ONE
app.get("/tareas/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const t = tareas.find(x => x.id === id);
  if (!t) return res.status(404).json({ ok: false, msg: "no encontrada" });

  res.json(t);
});

// UPDATE (nombre y/o completada)
app.put("/tareas/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const t = tareas.find(x => x.id === id);
  if (!t) return res.status(404).json({ ok: false, msg: "no encontrada" });

  const { nombre, completada } = req.body || {};

  if (nombre !== undefined) {
    if (!nombreValido(nombre)) return res.status(400).json({ ok: false, msg: "nombre inválido" });
    if (existeNombre(nombre, id)) return res.status(409).json({ ok: false, msg: "ya existe una tarea con ese nombre" });
    t.nombre = nombre.trim();
  }

  if (completada !== undefined) {
    t.completada = boolFrom(completada);
  }

  res.json({ ok: true });
});

// DELETE
app.delete("/tareas/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const idx = tareas.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ ok: false, msg: "no encontrada" });

  tareas.splice(idx, 1);
  res.json({ ok: true });
});

app.listen(3000, () => console.log("API tareas lista en http://localhost:3000"));

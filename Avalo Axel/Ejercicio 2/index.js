import express from "express";
const port = 3000;

const app = express();
app.use(express.json());

// Estructura interna
// { id, nombre, notas: [n1, n2, n3] }
let nextId = 1;
const alumnos = [];

const nombreValido = (s) => typeof s === "string" && s.trim().length > 0;
const notaValida = (n) => Number.isFinite(n) && n >= 0 && n <= 10;

function promedioDe(notas) {
  const p = (notas[0] + notas[1] + notas[2]) / 3;
  return Math.round(p * 100) / 100; // 2 decimales
}
function condicionSegun(prom) {
  if (prom >= 8) return "Promocionado";
  if (prom >= 6) return "Aprobado"; // incluye 6 y 7.x
  return "Reprobado";
}
function existeNombre(nombre, excluirId = null) {
  const n = nombre.trim().toLowerCase();
  return alumnos.some(a => a.nombre.trim().toLowerCase() === n && a.id !== excluirId);
}

app.post("/alumnos", (req, res) => {
  const { nombre, notas } = req.body || {};

  if (!nombreValido(nombre)) {
    return res.status(400).json({ ok: false, msg: "nombre requerido (string no vacío)" });
  }
  if (!Array.isArray(notas) || notas.length !== 3) {
    return res.status(400).json({ ok: false, msg: "notas debe ser un array de 3 números (0..10)" });
  }
  const [n1, n2, n3] = notas.map(Number);
  if (!notaValida(n1) || !notaValida(n2) || !notaValida(n3)) {
    return res.status(400).json({ ok: false, msg: "todas las notas deben estar entre 0 y 10" });
  }
  if (existeNombre(nombre)) {
    return res.status(409).json({ ok: false, msg: "ya existe un alumno con ese nombre" });
  }

  const nuevo = { id: nextId++, nombre: nombre.trim(), notas: [n1, n2, n3] };
  alumnos.push(nuevo);
  res.status(201).json({ ok: true, id: nuevo.id });
});

//devuelve promedio y condición calculados al vuelo
app.get("/alumnos", (_req, res) => {
  const data = alumnos.map(a => {
    const prom = promedioDe(a.notas);
    return { ...a, promedio: prom, condicion: condicionSegun(prom) };
  });
  res.json(data);
});

// READ ONE por id
app.get("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const a = alumnos.find(x => x.id === id);
  if (!a) return res.status(404).json({ ok: false, msg: "no encontrado" });

  const prom = promedioDe(a.notas);
  res.json({ ...a, promedio: prom, condicion: condicionSegun(prom) });
});

// READ ONE por nombre
app.get("/alumnos/por-nombre/:nombre", (req, res) => {
  const n = String(req.params.nombre || "").trim().toLowerCase();
  const a = alumnos.find(x => x.nombre.trim().toLowerCase() === n);
  if (!a) return res.status(404).json({ ok: false, msg: "no encontrado" });

  const prom = promedioDe(a.notas);
  res.json({ ...a, promedio: prom, condicion: condicionSegun(prom) });
});

// actulizar
app.put("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const a = alumnos.find(x => x.id === id);
  if (!a) return res.status(404).json({ ok: false, msg: "no encontrado" });

  const { nombre, notas } = req.body || {};

  if (nombre !== undefined) {
    if (!nombreValido(nombre)) return res.status(400).json({ ok: false, msg: "nombre inválido" });
    if (existeNombre(nombre, id)) return res.status(409).json({ ok: false, msg: "ya existe un alumno con ese nombre" });
    a.nombre = nombre.trim();
  }

  if (notas !== undefined) {
    if (!Array.isArray(notas) || notas.length !== 3) {
      return res.status(400).json({ ok: false, msg: "notas debe ser un array de 3 números (0..10)" });
    }
    const [n1, n2, n3] = notas.map(Number);
    if (!notaValida(n1) || !notaValida(n2) || !notaValida(n3)) {
      return res.status(400).json({ ok: false, msg: "todas las notas deben estar entre 0 y 10" });
    }
    a.notas = [n1, n2, n3];
  }

  res.json({ ok: true });
});

// eliminar
app.delete("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, msg: "id inválido" });

  const idx = alumnos.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ ok: false, msg: "no encontrado" });

  alumnos.splice(idx, 1);
  res.json({ ok: true });
});

app.listen(3000, () => console.log("API alumnos lista en http://localhost:3000"));

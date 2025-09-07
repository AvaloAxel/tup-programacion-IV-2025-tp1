import express from "express";
const port = 3001;

const app = express();
app.use(express.json());

const calculos = []; // guardará los cálculos hechos

app.listen(3001, () => {
  console.log("Servidor escuchando en http://localhost:3001");
});
app.post("/calculos", (req, res) => {
  const { base, altura } = req.body;

  // Validación
  if (!base || !altura || base <= 0 || altura <= 0) {
    return res.status(400).json({ ok: false, msg: "base y altura deben ser > 0" });
  }

  const perimetro = 2 * (base + altura);
  const superficie = base * altura;

  calculos.push({ base, altura, perimetro, superficie });

  res.status(201).json({ ok: true, msg: "Cálculo agregado" });
});
app.get("/calculos", (req, res) => {
  const resultado = calculos.map(c => {
    const tipo = c.base === c.altura ? "Cuadrado" : "Rectángulo";
    return { ...c, tipo };
  });

  res.json(resultado);
});

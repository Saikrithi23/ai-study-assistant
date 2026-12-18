import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`Study Assistant backend running at http://localhost:${PORT}`);
});

import express from "express";
import cors from "cors";
import morgan from "morgan";

import { prismaErrorHandler } from "./lib/prisma.js"; // NOVO

const app = express();

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Importas as rotas.
import indexRouter from "./routes/index.js";
import usersRouter from "./routes/users.js";
import recipesRouter from "./routes/recipes.js";

app.use("/", indexRouter);
app.use("/api/users", usersRouter);
app.use("/api/recipes", recipesRouter);
//app.use('/usuarios', usersRouter);

// Imagens enviadas: http://localhost:5000/uploads/recipes/<arquivo>
app.use("/uploads", express.static("uploads"));

// 404
app.use((req, res) => {
  res.status(404).json({
    error: "Not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const error = prismaErrorHandler(err);
  const statusCode = error.status || err.status || 500;
  res.status(statusCode).json({
    error:
      statusCode !== 500 ? error.message || err.message : "Internal server 500",
  });
});

// let message = err.status ? err.message : 'outra coisa';

export default app;

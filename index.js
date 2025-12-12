import express from "express";
import csurf from "csurf";
import cookieParser from "cookie-parser";
import session from "express-session";
import flash from "express-flash";
import apiRoutes from "./routes/apiRoutes.js";
import appRoutes from "./routes/appRoutes.js";
import usuarioRoutes from "./routes/usuariosRoutes.js";
import propiedadesRoutes from "./routes/propiedadesRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import autenticar from "./middleware/autenticar.js";
import variables from "./middleware/variables.js";
import db from "./config/db.js";

// Crear APP
const app = express();

// Habilitar lectura de los forms
app.use(express.urlencoded({ extended: true }));

// Habilitar el Cookie Parser
app.use(cookieParser());

// Configurar sesiones
app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);

// Habilitar Flash
app.use(flash());

// Habiliar el CSRF
app.use(csurf({ cookie: true }));

// Conexion a la DB
try {
  await db.authenticate();
  // Apply model changes to DB (will create new columns like 'activa' if missing)
  await db.sync({ alter: true });
  console.log("La conexion es correcta a la DB");
} catch (error) {
  console.error("No se puede conectar", error);
}

// Habilitar Pug
app.set("view engine", "pug");
app.set("views", "./views");

// Definir la ruta Public
app.use(express.static("public"));

// Inyectar variables globales (categorias, csrfToken) en res.locals
app.use(autenticar);
app.use(variables);

// Routing
app.use("/", appRoutes);
app.use("/auth", usuarioRoutes);
app.use("/", propiedadesRoutes);
app.use("/api", apiRoutes);
app.use("/admin/categorias", categoriaRoutes);

// Definir el puerto
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("El servidor esta corriendo en el puerto: " + port);
});

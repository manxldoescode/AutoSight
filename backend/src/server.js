require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth-routes");
const survRoutes = require("./routes/surveillance-routes");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");

//connect to database
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("mongodb is successfully connected"))
  .catch((e) => console.error("An Error has occured : ", e));

app.use(express.json());

app.use(
  cors({
    origin: ["http://192.168.1.14:3000", "http://localhost:5173"], //frontend urls
    credentials: true,
  }),
);

//for the images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//check if the endpoint hits

app.use((req, res, next) => {
  console.log(`Recieved ${req.method} request to ${req.url}`);
  next();
});

app.use("/auth", authRoutes);
app.use("/api", survRoutes);

//starts the server
app.listen(PORT, () => {
  console.log(`server is running on ${PORT}`);
});

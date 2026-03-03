require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const methodOverride = require("method-override");
const Dog = require("./models/dog");
const app = express();

//Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(morgan("dev"));
app.set("view engine", "ejs");

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connectd to MongoDB");
    } catch (err) {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
    }
}
connectDB();

app.get("/test", (req,res) => {
    res.send("Server is running");
});

app.get("/", (req,res) => res.redirect("/dogs"));

app.get("/dogs", async (req, res) => {
    const dogs = await Dog.find();
    res.render("dogs/index", { dogs });
});

app.get("/dogs/new", (req,res) => {
    res.render("dogs/new");
});

app.post("/dogs", async (req,res) => {
    req.body.isAdopted = req.body.isAdopted === "on";
    await Dog.create(req.body);
    res.redirect("/dogs");
});

app.get("/dogs/:id", async (req, res) => {
  const dog = await Dog.findById(req.params.id);
  res.render("dogs/show", { dog });
});

app.get("/dogs/:id/edit", async (req, res) => {
  const dog = await Dog.findById(req.params.id);
  res.render("dogs/edit", { dog });
});

app.put("/dogs/:id", async (req, res) => {
  req.body.isAdopted = req.body.isAdopted === "on";
  await Dog.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.redirect(`/dogs/${req.params.id}`);
});

app.delete("/dogs/:id", async (req, res) => {
  await Dog.findByIdAndDelete(req.params.id);
  res.redirect("/dogs");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}`));
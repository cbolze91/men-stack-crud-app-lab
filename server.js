require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const methodOverride = require("method-override");
const Dog = require("./models/dog");
const app = express();

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

//Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(morgan("dev"));
app.set("view engine", "ejs");

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");
    } catch (err) {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
    }
}
connectDB();

// Test route
app.get("/test", (req, res) => {
    res.send("Server is running");
});

// Redirect root
app.get("/", (req, res) => res.redirect("/dogs"));


// INDEX
app.get("/dogs", async (req, res) => {
  try {
    const dogs = await Dog.find();
    res.render("dogs/index", { dogs });
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

// NEW
app.get("/dogs/new", (req, res) => {
    res.render("dogs/new");
});

// CREATE
app.post("/dogs", async (req, res) => {
  try {
    req.body.isAdopted = req.body.isAdopted === "on";
    await Dog.create(req.body);
    res.redirect("/dogs");
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

// SHOW
app.get("/dogs/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).render("error", { message: "Invalid Dog ID" });
    }

    const dog = await Dog.findById(req.params.id);

    if (!dog) {
      return res.status(404).render("error", { message: "Dog not found" });
    }

    res.render("dogs/show", { dog });
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

//EDIT
app.get("/dogs/:id/edit", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).render("error", { message: "Invalid Dog ID" });
    }

    const dog = await Dog.findById(req.params.id);

    if (!dog) {
      return res.status(404).render("error", { message: "Dog not found" });
    }

    res.render("dogs/edit", { dog });
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

//UPDATE
app.put("/dogs/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).render("error", { message: "Invalid Dog ID" });
    }

    req.body.isAdopted = req.body.isAdopted === "on";

    const dog = await Dog.findByIdAndUpdate(req.params.id, req.body, { runValidators: true });

    if (!dog) {
      return res.status(404).render("error", { message: "Dog not found" });
    }

    res.redirect(`/dogs/${req.params.id}`);
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

// DESTROY
app.delete("/dogs/:id", async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).render("error", { message: "Invalid Dog ID" });
    }

    const dog = await Dog.findByIdAndDelete(req.params.id);

    if (!dog) {
      return res.status(404).render("error", { message: "Dog not found" });
    }

    res.redirect("/dogs");
  } catch (error) {
    res.status(500).render("error", { message: error.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}`));
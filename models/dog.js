const mongoose = require("mongoose");
const dogSchema = new mongoose.Schema(
 {
    name: { type: String, required: true },
    breed: { type: String, required: true },
    age: { type: Number, min: 0 },
    image: { type: String },
    isAdopted: { type: Boolean, default: false },
 },
 { timestamps: true }
);

module.exports = mongoose.model("Dog", dogSchema);
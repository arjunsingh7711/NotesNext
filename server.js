import { auth } from "./middlewares/auth.js";
import express from "express";
import mongoose from "mongoose";
import { Note } from "./models/Note.js";
import dotenv from "dotenv";

dotenv.config();

console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS);
import authRoutes from "./routes/auth.js";

const app = express();
const port = process.env.PORT || 3000;
// Connect MongoDB
await mongoose.connect(process.env.MONGO_URL);
console.log("✅ MongoDB Connected");

app.use(express.static("public"));

app.use(express.json());
app.use("/auth", authRoutes);

app.post("/notes", auth, async (req, res) => {

    const { title, description } = req.body;

    const note = new Note({
        title,
        description,
        user: req.user.id
    });

    await note.save();

    res.json({ message: "Note Saved Successfully ✅" });
});

app.get("/notes", auth, async (req, res) => {

    const notes = await Note.find({ user: req.user.id });

    res.json(notes);
});

app.delete("/notes/:id", auth, async (req, res) => {

    await Note.findByIdAndDelete(req.params.id);

    res.json({
        message: "Note Deleted Successfully 🗑️"
    });

});

app.put("/notes/:id", auth, async (req, res) => {

    const { title, description } = req.body;

    await Note.findByIdAndUpdate(req.params.id, {
        title,
        description
    });

    res.json({
        message: "Note Updated Successfully ✏️"
    });

});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});



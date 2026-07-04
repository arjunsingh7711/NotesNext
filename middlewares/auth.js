import jwt from "jsonwebtoken";

export const auth = (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) return res.json({ message: "No token" });

    try {
        const data = jwt.verify(token, process.env.JWT_SECRET);
        req.user = data;
        next();
    } catch {
        res.json({ message: "Invalid token" });
    }
};
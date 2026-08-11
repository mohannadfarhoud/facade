const express = require("express");
const path = require("path");
const fs = require("fs");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "Too many submissions. Please try again later." },
});

const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function locals(req, extra = {}) {
  return {
    siteName: "ATLAS Facade",
    year: new Date().getFullYear(),
    nav,
    path: req.path,
    ...extra,
  };
}

app.get("/", (req, res) => {
  res.render("index", locals(req, { title: "Building Envelope Engineering" }));
});

app.get("/services", (req, res) => {
  res.render("services", locals(req, { title: "Services" }));
});

app.get("/projects", (req, res) => {
  res.render("projects", locals(req, { title: "Projects" }));
});

app.get("/about", (req, res) => {
  res.render("about", locals(req, { title: "About" }));
});

app.get("/contact", (req, res) => {
  res.render("contact", locals(req, { title: "Contact", sent: req.query.sent === "1" }));
});

app.post("/contact", contactLimiter, (req, res) => {
  const { name, email, company, phone, service, message } = req.body || {};
  const errors = [];

  if (!name || String(name).trim().length < 2) errors.push("Please enter your name.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    errors.push("Please enter a valid email.");
  }
  if (!message || String(message).trim().length < 10) {
    errors.push("Please include a brief project description.");
  }

  if (errors.length) {
    if (req.accepts("html") && !req.xhr && req.get("accept")?.includes("text/html")) {
      return res.status(400).render(
        "contact",
        locals(req, { title: "Contact", sent: false, errors, form: req.body })
      );
    }
    return res.status(400).json({ ok: false, errors });
  }

  const inquiry = {
    id: Date.now().toString(36),
    name: String(name).trim(),
    email: String(email).trim(),
    company: String(company || "").trim(),
    phone: String(phone || "").trim(),
    service: String(service || "").trim(),
    message: String(message).trim(),
    receivedAt: new Date().toISOString(),
  };

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    let list = [];
    if (fs.existsSync(INQUIRIES_FILE)) {
      list = JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8") || "[]");
    }
    list.push(inquiry);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(list, null, 2));
  } catch (err) {
    console.error("Failed to store inquiry:", err);
  }

  if (req.get("accept")?.includes("application/json")) {
    return res.json({ ok: true });
  }
  res.redirect("/contact?sent=1");
});

app.use((req, res) => {
  res.status(404).render("404", locals(req, { title: "Page not found" }));
});

app.listen(PORT, () => {
  console.log(`ATLAS Facade Engineering running at http://localhost:${PORT}`);
});

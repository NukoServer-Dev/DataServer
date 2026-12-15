import express from "express";
import type { ErrorRequestHandler } from "express";
import { config } from "dotenv";

config();

const app = express();
const PORT = Number(process.env.PORT ?? "5000");

app.use('/public', express.static('public'));
app.use('/style', express.static('style'));

app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render("index", {
        owner: process.env.OWNER_NAME,
        site_name: process.env.SERVER_NAME
    })
})

app.get('/header', (req, res) => {
    res.render("header", {
        owner: process.env.OWNER_NAME,
        site_name: process.env.SERVER_NAME
    })
})

app.use((req, res) => {
    res.status(404).render("notfound", {
        owner: process.env.OWNER_NAME
    })
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
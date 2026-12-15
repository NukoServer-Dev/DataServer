import express from "express";
import { config } from "dotenv";
import fs from 'node:fs/promises';
import path from "node:path";

config();

const app = express();
const PORT = Number(process.env.PORT ?? "5000");

const ROOT_DIR = path.resolve('./public');

// ファイル
app.use('/public', express.static('public'));
app.use('/style', express.static('style'));

app.set('view engine', 'ejs');

// トップとヘッダー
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

// API
app.get('/api/files', async (req, res) => {
    try {
        const requestedPath = req.query.path || '';

        if (typeof requestedPath !== 'string') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid path'
            });
        }

        const targetPath = path.resolve(ROOT_DIR, requestedPath);

        if (
            targetPath !== ROOT_DIR &&
            !targetPath.startsWith(ROOT_DIR + path.sep)
        ) {
            return res.status(403).json({
                status: 'error',
                message: 'アクセスが拒否されました。'
            });
        }

        const realPath = await fs.realpath(targetPath);

        if (
            realPath !== ROOT_DIR &&
            !realPath.startsWith(ROOT_DIR + path.sep)
        ) {
            return res.status(403).json({
                status: 'error',
                message: 'アクセスが拒否されました。'
            });
        }

        const stat = await fs.stat(realPath);

        if (!stat.isDirectory()) {
            return res.status(400).json({
                status: 'error',
                message: 'アクセスが拒否されました。'
            });
        }

        const entries = await fs.readdir(realPath, {
            withFileTypes: true
        });

        const files = entries.map((entry) => ({
            name: entry.name,
            type: entry.isDirectory()
                ? 'directory'
                : entry.isFile()
                    ? 'file'
                    : 'other'
        }));

        res.json({
            status: 'ok',
            path: requestedPath,
            files
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: 'error',
            message: '不明なエラーが発生しました。'
        });
    }
});


// notfound
app.use((req, res) => {
    res.status(404).render("notfound", {
        owner: process.env.OWNER_NAME
    })
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
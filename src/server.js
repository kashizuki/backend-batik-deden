import express from 'express';
import 'dotenv/config';

const app = express();
const host = process.env.HOST || 'localhost';
const port = process.env.PORT || '3000';

app.use(express.json())
app.listen(port, () => {
    console.log(`Server running on http://${host}:${port}`)
});
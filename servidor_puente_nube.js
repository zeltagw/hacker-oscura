const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const app = express();
app.use(express.json());

let phoneWs = null;

app.post('/comando', (req, res) => {
    if (!phoneWs) return res.json({ mensaje: 'Móvil no conectado' });
    const comando = JSON.stringify(req.body);
    phoneWs.send(comando);
    const timeout = setTimeout(() => res.json({ mensaje: 'Comando enviado, sin respuesta inmediata' }), 15000);
    const onMessage = (msg) => {
        clearTimeout(timeout);
        phoneWs.removeListener('message', onMessage);
        res.json({ mensaje: msg });
    };
    phoneWs.on('message', onMessage);
});

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
wss.on('connection', (ws) => {
    console.log('Móvil conectado');
    phoneWs = ws;
    ws.on('close', () => { phoneWs = null; console.log('Móvil desconectado'); });
});

server.listen(3000, () => console.log('Puente en puerto 3000'));

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint que recibe las credenciales dinámicamente
app.get('/stream', async (req, res) => {
    const { server_url, username, password, stream_id } = req.query;
    
    if (!server_url || !username || !password || !stream_id) {
        return res.status(400).json({ error: 'Faltan parámetros: server_url, username, password, stream_id' });
    }
    
    // Construimos la URL del servidor Xtream con formato HLS (.m3u8)
    const upstreamUrl = `${server_url}/live/${username}/${password}/${stream_id}.ts`;
    
    try {
        console.log('?? Conectando a:', upstreamUrl);
        const response = await axios({
            method: 'get',
            url: upstreamUrl,
            responseType: 'stream',
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': '*/*',
                'Accept-Language': 'es-ES,es;q=0.9',
                'Connection': 'keep-alive'
            }
        });

        // Content-Type para HLS (formato que reproduce el navegador)
        res.set('Content-Type', 'video/mp2t');
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Cache-Control', 'no-cache');
        
        response.data.pipe(res);
        
    } catch (error) {
        console.error('? Error conectando con IPTV:', error.message);
        res.status(502).json({ error: 'Error de conexión con el servidor de origen' });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`?? Servidor Tiburón corriendo en puerto ${PORT}`);
    console.log(`Ejemplo: http://localhost:${PORT}/stream?server_url=http://neosfpoo.top:8080&username=92176632847321&password=79h4rudbuecs&stream_id=5558`);
});
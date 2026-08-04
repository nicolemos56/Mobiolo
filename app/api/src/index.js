import express from 'express';
import cors from 'cors';
import productRoutes from './routes/productRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Registra as rotas com o prefixo /api
app.use('/api', productRoutes);

// Middleware para rotas não encontradas (DEVE FICAR POR ÚLTIMO)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Rota não encontrada."
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API da Montra Rotativa a rodar na porta ${PORT}`);
});
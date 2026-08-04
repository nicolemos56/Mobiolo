import { ProductModel } from '../models/productModel.js';

export const getActiveProduct = async (req, res) => {
  try {
    const product = await ProductModel.findActiveProduct();

    if (!product) {
      return res.status(404).json({ 
        success: false,
        message: "Nenhum produto ativo na montra no momento." 
      });
    }

    const now = new Date();
    const expiresAt = new Date(product.expiresAt);
    const diffInSeconds = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));

    return res.status(200).json({
      success: true,
      ...product,
      timeRemainingInSeconds: diffInSeconds
    });
  } catch (error) {
    console.error('Erro no Controller de Produto:', error);
    return res.status(500).json({ error: "Erro interno ao buscar produto." });
  }
};

export const buyProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await ProductModel.decrementStock(id);

    if (!result.success) {
      if (result.reason === 'OUT_OF_STOCK') {
        return res.status(400).json({ success: false, message: "Produto esgotado!" });
      }
      return res.status(404).json({ success: false, message: "Produto não encontrado ou oferta expirada." });
    }

    return res.status(200).json({
      success: true,
      message: "Compra realizada com sucesso!",
      newStock: result.newStock
    });
  } catch (error) {
    console.error('Erro ao processar compra:', error);
    return res.status(500).json({ success: false, message: "Erro interno ao processar compra." });
  }
};
import { pool } from './db.js';

export const ProductModel = {
  async findActiveProduct() {
    // 1. Procura produto ativo e não expirado com estoque > 0
    const queryActive = `
      SELECT id, title, description, price, stock, image_url AS "imageUrl", is_active, expires_at AS "expiresAt"
      FROM products
      WHERE is_active = true AND expires_at > NOW() AND stock > 0
      LIMIT 1;
    `;
    const { rows } = await pool.query(queryActive);
    
    if (rows.length > 0) {
      return rows[0];
    }

    // 2. Se não houver produto ativo válido, aciona a rotação automática
    return await this.rotateToNextProduct();
  },

async rotateToNextProduct() {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Desativa todos os produtos atualmente ativos
      await client.query(`UPDATE products SET is_active = false WHERE is_active = true;`);

      // Seleciona o próximo produto disponível com estoque
      const nextProductRes = await client.query(`
        SELECT id FROM products 
        WHERE stock > 0 
        ORDER BY updated_at ASC 
        LIMIT 1 
        FOR UPDATE;
      `);

      if (nextProductRes.rows.length === 0) {
        await client.query('COMMIT');
        return null;
      }

      const nextId = nextProductRes.rows[0].id;

      // Ativa o novo produto garantindo validade de 24h a partir do momento atual
      const updateRes = await client.query(`
        UPDATE products 
        SET is_active = true, 
            expires_at = NOW() + INTERVAL '24 hours',
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, title, description, price, stock, image_url AS "imageUrl", is_active, expires_at AS "expiresAt";
      `, [nextId]);

      await client.query('COMMIT');
      return updateRes.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async decrementStock(productId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const checkQuery = `
        SELECT stock FROM products 
        WHERE id = $1 AND is_active = true AND expires_at > NOW() 
        FOR UPDATE;
      `;
      const checkRes = await client.query(checkQuery, [productId]);

      if (checkRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'NOT_FOUND' };
      }

      const currentStock = checkRes.rows[0].stock;
      if (currentStock <= 0) {
        await client.query('ROLLBACK');
        return { success: false, reason: 'OUT_OF_STOCK' };
      }

      const updateQuery = `
        UPDATE products 
        SET stock = stock - 1 
        WHERE id = $1 
        RETURNING stock;
      `;
      const updateRes = await client.query(updateQuery, [productId]);

      await client.query('COMMIT');
      return { success: true, newStock: updateRes.rows[0].stock };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
};
const pool = require('./db');

async function realizarTransferencia(origen, destino, monto) {

  const client = await pool.connect();

  try {

    console.log("Iniciando transacción...");
    await client.query('BEGIN');

    console.log("Revisando saldo de la cuenta origen...");

    const resultado = await client.query(
      'SELECT saldo FROM cuentas WHERE id = $1',
      [origen]
    );

    const saldo = resultado.rows[0].saldo;

    console.log("Saldo actual:", saldo);

    if (saldo < monto) {
      throw new Error("Saldo insuficiente");
    }

    console.log("Descontando dinero de la cuenta origen...");

    await client.query(
      'UPDATE cuentas SET saldo = saldo - $1 WHERE id = $2',
      [monto, origen]
    );

    console.log("Agregando dinero a la cuenta destino...");

    await client.query(
      'UPDATE cuentas SET saldo = saldo + $1 WHERE id = $2',
      [monto, destino]
    );

    await client.query('COMMIT');

    console.log("Transferencia realizada correctamente ✔");

  } catch (error) {

    console.log("Error detectado ❌");
    await client.query('ROLLBACK');

    console.error("Transacción cancelada:", error.message);

  } finally {

    client.release();

  }

}

// prueba
realizarTransferencia(1, 2, 100);
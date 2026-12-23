export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      ok: false,
      error: "Método no permitido"
    });
  }

  try {
    const pedido = req.body;

    if (!pedido || !Array.isArray(pedido.items) || pedido.items.length === 0) {
      return res.status(400).json({
        ok: false,
        error: "El pedido no contiene productos"
      });
    }

    const respuesta = await fetch(process.env.ZONCLOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        token: process.env.ZONCLOK_TOKEN,
        pedido
      })
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.error || "No se pudo guardar el pedido");
    }

    return res.status(200).json({
      ok: true,
      folio: resultado.folio
    });

  } catch (error) {
    console.error("Error al guardar pedido:", error);

    return res.status(500).json({
      ok: false,
      error: "No se pudo registrar el pedido"
    });
  }
}

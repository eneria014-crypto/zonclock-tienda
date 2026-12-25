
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

    if (!process.env.ZONCLOK_URL || !process.env.ZONCLOK_TOKEN) {
      throw new Error("Falta configurar ZONCLOK_URL o ZONCLOK_TOKEN");
    }

    const respuesta = await fetch(process.env.ZONCLOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        token: process.env.ZONCLOK_TOKEN,
        pedido
      })
    });

    const texto = await respuesta.text();

    console.log("Respuesta de Google:", {
      status: respuesta.status,
      contentType: respuesta.headers.get("content-type"),
      respuesta: texto.substring(0, 1000)
    });

    let resultado;

    try {
      resultado = JSON.parse(texto);
    } catch {
      throw new Error("Google no respondió con JSON. Revisar Runtime Logs.");
    }

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.error || "Google no pudo guardar el pedido");
    }

    return res.status(200).json({
      ok: true,
      folio: resultado.folio
    });

  } catch (error) {
    console.error("ERROR REAL AL GUARDAR PEDIDO:", error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}

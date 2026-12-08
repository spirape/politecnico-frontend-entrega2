// MODELO (compartido) · Cliente HTTP del BFF. El navegador solo conoce /api/*.
export class ErrorApi extends Error {
  constructor(
    public readonly codigo: string,
    message: string,
    public readonly estado: number,
    public readonly datos?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export async function llamarBff<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? "GET",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin", // en producción la cookie HttpOnly del BFF viaja sola; JS nunca la lee
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ErrorApi(
      json.codigo ?? "ERROR",
      json.mensaje ?? "No pudimos completar la solicitud. Intenta de nuevo.",
      res.status,
      json,
    );
  }
  return json as T;
}

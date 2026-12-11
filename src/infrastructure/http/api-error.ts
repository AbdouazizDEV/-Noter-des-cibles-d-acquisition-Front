export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function messageFromErrorBody(
  body: unknown,
  status: number,
): { message: string; details: string[] } {
  if (isRecord(body) && "message" in body) {
    const message = body.message;
    if (Array.isArray(message)) {
      const details = message.filter((item): item is string => typeof item === "string" && item.trim() !== "");
      return {
        message: "Certaines valeurs envoyées sont invalides.",
        details,
      };
    }
    if (typeof message === "string" && message.trim() !== "") {
      const text = message.trim();
      return { message: text, details: [text] };
    }
  }

  return { message: fallbackMessage(status), details: [] };
}

function fallbackMessage(status: number): string {
  if (status === 400) {
    return "La requête est invalide.";
  }
  if (status === 401) {
    return "L'identification a échoué.";
  }
  if (status === 404) {
    return "La ressource est introuvable.";
  }
  if (status === 409) {
    return "Cette opération entre en conflit avec des données existantes.";
  }
  if (status === 503) {
    return "Le service est momentanément indisponible.";
  }
  if (status >= 500) {
    return "Une erreur interne est survenue.";
  }
  return "La requête a échoué.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

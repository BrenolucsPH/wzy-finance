// Endereço público de atendimento, definido por quem opera a instalação.
const configured = (process.env.NEXT_PUBLIC_PRIVACY_CONTACT || "").trim();
export const privacyContact = /^[^\s@<>"?]+@[^\s@<>"?]+\.[^\s@<>"?]+$/.test(
  configured,
)
  ? configured
  : "";

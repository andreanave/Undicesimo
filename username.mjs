// Dominio riservato. L'identificativo tecnico non deve ricevere posta.
export function loginId(username) {
  const name = username.trim().toLowerCase()
  if (!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(name)) {
    throw new Error('Usa da 3 a 24 caratteri. Inizia con una lettera o un numero e usa solo lettere senza accenti, numeri, trattini o underscore.')
  }
  return name + '@undicesimo.invalid'
}

// A conta de demonstração vê as reservas, mas não o contato dos clientes.

export function mascararTelefone(telefone: string): string {
  return `(${telefone.slice(0, 2)}) •••••-${telefone.slice(-4)}`;
}

export function mascararEmail(email: string): string {
  const [nome, dominio] = email.split('@');
  return `${nome[0]}•••@${dominio}`;
}

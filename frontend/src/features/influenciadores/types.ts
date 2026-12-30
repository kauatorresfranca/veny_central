export const STATUS = {
  ideia: "Em análise", aprovado: "Aprovado", proximo_envio: "Próximo envio",
  parceria_ativa: "Parceria ativa", descartado: "Descartado",
} as const;
export const PARCERIAS = {
  envio_peca: "Envio de peça", permuta: "Permuta", valor_fixo: "Valor fixo", comissao: "Comissão",
} as const;

export type Influenciador = {
  id: number; nome: string; arroba: string; seguidores: number;
  status: keyof typeof STATUS; tipo_parceria: keyof typeof PARCERIAS | null;
  valor_centavos: number | null; cupom: string | null;
  seguidores_ganhos: number; vendas: number; observacoes: string | null;
};

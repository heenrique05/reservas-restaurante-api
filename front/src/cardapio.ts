// O cardápio do site. Pra mudar um prato ou um preço, é só editar aqui.
// Preços em reais. "assinatura: true" coloca o selo de prato da casa.

export type Prato = { nome: string; descricao: string; preco: number; assinatura?: boolean };
export type Categoria = { id: string; nome: string; pratos: Prato[] };

export const CARDAPIO: Categoria[] = [
  {
    id: 'parrilla',
    nome: 'Da parrilla',
    pratos: [
      { nome: 'Picanha na parrilla', descricao: '400 g, corte alto, sal grosso e brasa de carvalho. Serve 2 pessoas.', preco: 129, assinatura: true },
      { nome: 'Costela fogo de chão', descricao: '12 horas no fogo lento, desmanchando no garfo.', preco: 112, assinatura: true },
      { nome: 'Ancho', descricao: '350 g de miolo do contrafilé, marmorizado e suculento.', preco: 118 },
      { nome: 'Bife de chorizo', descricao: '350 g, crosta tostada e ponto rosado por dentro.', preco: 108 },
      { nome: 'Fraldinha na manteiga de ervas', descricao: 'Fatiada na tábua, com manteiga de alecrim e alho.', preco: 96 },
    ],
  },
  {
    id: 'entradas',
    nome: 'Entradas',
    pratos: [
      { nome: 'Provoleta na chapa', descricao: 'Provolone tostado, orégano fresco e mel picante.', preco: 42, assinatura: true },
      { nome: 'Linguiça artesanal', descricao: 'Feita na casa, assada na brasa, com vinagrete.', preco: 38 },
      { nome: 'Coração de frango', descricao: 'No espeto, com alho dourado e limão.', preco: 34 },
      { nome: 'Pão de alho da casa', descricao: 'Massa de fermentação natural e manteiga de alho.', preco: 24 },
    ],
  },
  {
    id: 'acompanhamentos',
    nome: 'Acompanhamentos',
    pratos: [
      { nome: 'Batata rústica', descricao: 'Com casca, alecrim e flor de sal.', preco: 26 },
      { nome: 'Arroz biro-biro', descricao: 'Com ovo, bacon, batata palha e cheiro-verde.', preco: 24 },
      { nome: 'Mandioca na manteiga', descricao: 'Cozida e dourada na manteiga de garrafa.', preco: 22 },
      { nome: 'Farofa da casa', descricao: 'De manteiga, com bacon e banana-da-terra.', preco: 18 },
      { nome: 'Vinagrete', descricao: 'Tomate, cebola roxa, pimentão e coentro.', preco: 14 },
    ],
  },
  {
    id: 'sobremesas',
    nome: 'Sobremesas',
    pratos: [
      { nome: 'Abacaxi na brasa', descricao: 'Com canela, açúcar queimado e sorvete de creme.', preco: 34, assinatura: true },
      { nome: 'Petit gâteau de doce de leite', descricao: 'Com sorvete de baunilha e farofa de castanha.', preco: 38 },
      { nome: 'Pudim da casa', descricao: 'De leite, liso, com calda de caramelo.', preco: 26 },
    ],
  },
  {
    id: 'bebidas',
    nome: 'Bebidas',
    pratos: [
      { nome: 'Vinho tinto da casa', descricao: 'Malbec argentino, a taça.', preco: 36 },
      { nome: 'Caipirinha de limão', descricao: 'Cachaça artesanal de Minas.', preco: 32 },
      { nome: 'Chope', descricao: 'Pilsen, 300 ml.', preco: 16 },
      { nome: 'Suco natural', descricao: 'Laranja, limão ou abacaxi com hortelã.', preco: 14 },
      { nome: 'Água mineral', descricao: 'Com ou sem gás.', preco: 9 },
    ],
  },
];

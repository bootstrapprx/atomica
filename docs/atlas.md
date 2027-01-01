# Atlas dos 118 elementos / Atlas of the 118 elements

A pesquisa que alimenta esta camada foi organizada em dezesseis frentes por
elemento: dados e estrutura; formação cósmica; história e descobrimento;
imagem; usos; biologia e toxicidade; abundância e suprimento; isótopos e
radioatividade; compostos e ligas; Brasil e Amazônia; fronteira e tabela
estendida; computação e IA; cultura; espectroscopia e identificação;
eletroquímica e energia; geologia e minerais.

The research behind this layer was organized in sixteen fronts per element:
data and structure; cosmic formation; history and discovery; image; uses;
biology and toxicity; abundance and supply; isotopes and radioactivity;
compounds and alloys; Brazil and the Amazon; frontier and the extended
table; computation and AI; culture; spectroscopy and identification;
electrochemistry and energy; geology and minerals.

## O que entrou no app / What shipped in the app

`site/data/atlas.js` expõe `ATLAS_LAYERS`, `originCode(e)` e
`atlasRows(e, pt)`. As fichas estáticas geradas por `tools/articles.mjs`
ganharam uma seção bilíngue **Atlas / Atlas do elemento** com:

- **Origem cósmica** — primordial, espalação por raios cósmicos, fusão
  estelar, grupo do ferro, captura de nêutrons (processos s e r), cadeias
  de decaimento, actinídeos herdados, artificial e superpesado.
- **Onde é encontrado** — ocorrência e processo de concentração
  (magmático, hidrotermal, sedimentar, evaporítico, placer, laterítico).
- **Identificação** — chama, linhas espectrais, raios X característicos,
  ICP-MS, assinatura radioativa ou cadeias de decaimento.
- **Honestidade da imagem** — mineral, composto, liga, ilustração e imagem
  de IA nunca são fotografia de amostra pura; superpesados não têm amostra
  macroscópica.
- **Curiosidade** e **Brasil e Amazônia** quando há destaque curado
  (Carajás, Pitinga, Autazes, Jequitinhonha, Araxá/Catalão, IPEN etc.).

## Regras de honestidade / Honesty rules

1. Dado medido, estimado, previsto e desconhecido ficam separados.
2. Propriedade macroscópica de superpesado não é inventada: posição na
   tabela é fato; cor, densidade e fusão, em geral, são previsão.
3. Toda imagem futura precisa de natureza, autor, fonte, licença, escala,
   pureza e forma física na legenda.
4. Abundância não é reserva; reserva não é produção; produção não é refino.
5. Forma química decide toxicidade: mercúrio elementar, sais e
   metilmercúrio são exposições diferentes.

## Fontes de desenho / Design sources

IUPAC (tabela e nomes), PubChem (espinha tabular), NIST (espectros e
composições isotópicas), Royal Society of Chemistry (fichas narrativas),
USGS (minerais e suprimento) e SGB/ANM (Brasil). Nenhum dado é buscado em
tempo de build; tudo continua local, como o restante do Atomica.

## Próximos passos sugeridos / Suggested next steps

- Destacar curiosidades para os elementos ainda sem texto curado.
- Adicionar imagens verificadas com manifesto de licença por elemento.
- Levar as linhas do atlas também para o painel interativo da tabela.

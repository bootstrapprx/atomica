// Atlas layer for the 118 elements.
//
// The research behind this file was organized in sixteen layers per element:
// data, cosmic formation, history, image, uses, biology/toxicity, supply,
// isotopes, compounds, Brazil/Amazon, frontier, computation/AI, culture,
// spectroscopy, electrochemistry and geology. This module ships the layers
// that can be stated honestly for every element today (cosmic origin,
// occurrence, identification and image honesty) plus curated highlights.
// Measured, estimated, predicted and unknown values must stay distinct:
// a mineral, a compound, an illustration or an AI image is never a
// photograph of a pure sample, and superheavy elements have no
// macroscopic sample to photograph.
//
// Sources consulted for the layer design: IUPAC periodic table, PubChem,
// NIST atomic spectra and isotopic compositions, Royal Society of
// Chemistry periodic table, USGS mineral data and SGB (Brazil).

export const ATLAS_LAYERS = [
  ['data', 'Data and structure', 'Dados e estrutura'],
  ['formation', 'Cosmic formation', 'Formação cósmica'],
  ['history', 'History and discovery', 'História e descobrimento'],
  ['image', 'Image of the element', 'Imagem do elemento'],
  ['uses', 'Uses and importance', 'Usos e importância'],
  ['biology', 'Biology and toxicity', 'Biologia e toxicidade'],
  ['supply', 'Abundance and supply', 'Abundância e suprimento'],
  ['isotopes', 'Isotopes and radioactivity', 'Isótopos e radioatividade'],
  ['compounds', 'Compounds and alloys', 'Compostos e ligas'],
  ['brazil', 'Brazil and the Amazon', 'Brasil e Amazônia'],
  ['frontier', 'Frontier and extended table', 'Fronteira e tabela estendida'],
  ['computation', 'Computation and AI', 'Computação e IA'],
  ['culture', 'Culture', 'Cultura'],
  ['spectroscopy', 'Spectroscopy and identification', 'Espectroscopia e identificação'],
  ['electrochemistry', 'Electrochemistry and energy', 'Eletroquímica e energia'],
  ['geology', 'Geology and minerals', 'Geologia e minerais'],
];

const ORIGINS = {
  primordial: [
    'Primordial: made in the first minutes after the Big Bang. Stars consume it; they are not its main source.',
    'Primordial: formado nos primeiros minutos após o Big Bang. As estrelas o consomem; não são sua fonte principal.',
  ],
  primordialStellar: [
    'Mostly primordial, from Big Bang nucleosynthesis, with more made later by stellar fusion (proton-proton chain and CNO cycle).',
    'Majoritariamente primordial, da nucleossíntese do Big Bang, com produção adicional posterior por fusão estelar (cadeia próton-próton e ciclo CNO).',
  ],
  lithium: [
    'A trace was made in the Big Bang, stars tend to destroy it, and cosmic rays add more. Its primordial abundance is still an open problem.',
    'Um traço foi formado no Big Bang, as estrelas tendem a destruí-lo e os raios cósmicos acrescentam mais. Sua abundância primordial ainda é um problema aberto.',
  ],
  spallation: [
    'Mainly cosmic-ray spallation: fast particles shatter heavier nuclei in interstellar space. Ordinary stellar fusion does not build it efficiently, which is why it is rare.',
    'Principalmente espalação por raios cósmicos: partículas rápidas quebram núcleos mais pesados no espaço interestelar. A fusão estelar comum não o produz com eficiência, e por isso ele é raro.',
  ],
  stellar: [
    'Stellar fusion: built inside stars, in stages that end at the iron group, and scattered by stellar winds and supernovae.',
    'Fusão estelar: formado dentro de estrelas, em estágios que terminam no grupo do ferro, e espalhado por ventos estelares e supernovas.',
  ],
  ironGroup: [
    'Iron-group nucleosynthesis in massive stars and supernovae. Fusion beyond this region consumes more energy than it releases, so heavier elements need neutron capture instead.',
    'Nucleossíntese do grupo do ferro em estrelas massivas e supernovas. Fundir além dessa região consome mais energia do que libera, então elementos mais pesados exigem captura de nêutrons.',
  ],
  neutronCapture: [
    'Neutron capture beyond iron: the slow s-process in evolved giant stars and the rapid r-process in extreme events such as neutron-star mergers, in proportions that vary by element.',
    'Captura de nêutrons além do ferro: o processo s, lento, em gigantes evoluídas, e o processo r, rápido, em eventos extremos como fusões de estrelas de nêutrons, em proporções que variam por elemento.',
  ],
  noStable: [
    'No stable isotope. It is made by the s-process inside stars, in traces by uranium fission on Earth, and artificially for medicine and research.',
    'Sem isótopo estável. É produzido pelo processo s dentro de estrelas, em traços pela fissão do urânio na Terra, e artificialmente para medicina e pesquisa.',
  ],
  bismuth: [
    'Inherited neutron-capture material from before the Solar System. Natural bismuth is almost entirely Bi-209, whose half-life of about 2 x 10^19 years makes it effectively stable on any human or geological timescale.',
    'Material de captura de nêutrons herdado de antes do Sistema Solar. O bismuto natural é quase inteiramente Bi-209, cuja meia-vida de cerca de 2 x 10^19 anos o torna efetivamente estável em qualquer escala humana ou geológica.',
  ],
  decayChain: [
    'Ancient r-process material inherited by the Solar System, kept present today mainly as a step in the uranium and thorium decay chains.',
    'Material antigo do processo r herdado pelo Sistema Solar, mantido presente hoje principalmente como etapa das cadeias de decaimento do urânio e do tório.',
  ],
  actinide: [
    'R-process element formed before the Solar System existed. The Earth inherited it; no star is making the atoms found in its ores today.',
    'Elemento do processo r formado antes de o Sistema Solar existir. A Terra o herdou; nenhuma estrela está produzindo os átomos encontrados hoje em seus minérios.',
  ],
  traceArtificial: [
    'Predominantly artificial, made in reactors and explosions, with only traces formed naturally by neutron capture in uranium ores.',
    'Predominantemente artificial, produzido em reatores e explosões, com apenas traços formados naturalmente por captura de nêutrons em minérios de urânio.',
  ],
  artificial: [
    'Artificial: synthesized in laboratories and reactors. It has no stable isotope and no natural stockpile.',
    'Artificial: sintetizado em laboratórios e reatores. Não tem isótopo estável nem estoque natural.',
  ],
  superheavy: [
    'Artificial and superheavy: made a few atoms at a time by fusing lighter nuclei in accelerators, and identified by their decay chains. There is no macroscopic sample.',
    'Artificial e superpesado: produzido poucos átomos por vez pela fusão de núcleos mais leves em aceleradores, e identificado por suas cadeias de decaimento. Não existe amostra macroscópica.',
  ],
};

export function originCode(e) {
  if (e.n === 1) return 'primordial';
  if (e.n === 2) return 'primordialStellar';
  if (e.n === 3) return 'lithium';
  if (e.n === 4 || e.n === 5) return 'spallation';
  if (e.n <= 26) return 'stellar';
  if (e.n <= 28) return 'ironGroup';
  if (e.n === 43 || e.n === 61) return 'noStable';
  if (e.n <= 82) return 'neutronCapture';
  if (e.n === 83) return 'bismuth';
  if (e.n === 90 || e.n === 92) return 'actinide';
  if (e.n <= 92) return 'decayChain';
  if (e.n <= 94) return 'traceArtificial';
  if (e.n <= 103) return 'artificial';
  return 'superheavy';
}

const OCCURRENCE_BY_CATEGORY = {
  alkali: [
    'Never free in nature: found as salts and in silicate minerals, and obtained by electrolysis or chemical reduction.',
    'Nunca livre na natureza: encontrado como sais e em minerais silicáticos, e obtido por eletrólise ou redução química.',
  ],
  alkaline: [
    'Found in minerals such as carbonates, sulfates and silicates, never as the free metal in nature.',
    'Encontrado em minerais como carbonatos, sulfatos e silicatos, nunca como metal livre na natureza.',
  ],
  transition: [
    'Concentrated in ores, often sulfides or oxides, formed by magmatic or hydrothermal processes.',
    'Concentrado em minérios, em geral sulfetos ou óxidos, formados por processos magmáticos ou hidrotermais.',
  ],
  post: [
    'Found in ores and as a by-product of refining other metals.',
    'Encontrado em minérios e como subproduto do refino de outros metais.',
  ],
  metalloid: [
    'Found in minerals and compounds, rarely as the pure element in nature.',
    'Encontrado em minerais e compostos, raramente como elemento puro na natureza.',
  ],
  nonmetal: [
    'Found mainly in compounds: in air, water, minerals and living matter.',
    'Encontrado principalmente em compostos: no ar, na água, em minerais e na matéria viva.',
  ],
  halogen: [
    'Found as salts and in seawater and brines; the free element is reactive and does not accumulate in nature.',
    'Encontrado como sais e na água do mar e em salmouras; o elemento livre é reativo e não se acumula na natureza.',
  ],
  noble: [
    'Found as a trace gas in the atmosphere and trapped in rocks and gas reservoirs; chemically almost inert.',
    'Encontrado como gás-traço na atmosfera e aprisionado em rochas e reservatórios de gás; quimicamente quase inerte.',
  ],
  lanth: [
    'A rare-earth element: not truly rare in the crust, but dispersed. Ores include monazite, bastnasite and xenotime; separation is the hard part.',
    'Elemento de terras raras: não é realmente raro na crosta, mas é disperso. Os minérios incluem monazita, bastnaesita e xenotima; a separação é a parte difícil.',
  ],
  act: [
    'Found in uranium and thorium ores, or produced artificially; every isotope is radioactive.',
    'Encontrado em minérios de urânio e tório, ou produzido artificialmente; todo isótopo é radioativo.',
  ],
};

// Curated highlights: [curiosity en, curiosity pt, occurrence en, occurrence pt,
// brazil en, brazil pt]. Any slot may be null.
const HIGHLIGHTS = {
  H: [
    'About 74% of the mass of ordinary matter in the universe, yet the rarest fuel on Earth in free form: almost all of it here is locked in water and compounds.',
    'Cerca de 74% da massa da matéria comum do universo, mas o combustível livre mais escasso da Terra: quase todo ele aqui está preso em água e compostos.',
    'Stars and gas clouds in the Solar System; on Earth, in water, hydrocarbons and living matter.',
    'Estrelas e nuvens de gás no Sistema Solar; na Terra, na água, em hidrocarbonetos e na matéria viva.',
    null, null,
  ],
  He: [
    'Identified in the Sun in 1868, 27 years before it was isolated on Earth. It escapes the planet, so the commercial supply comes from natural-gas reservoirs.',
    'Identificado no Sol em 1868, 27 anos antes de ser isolado na Terra. Ele escapa do planeta, então o suprimento comercial vem de reservatórios de gás natural.',
    'Gas giants and the Sun; on Earth, trapped in some natural-gas fields, formed by alpha decay of uranium and thorium.',
    'Gigantes gasosos e o Sol; na Terra, aprisionado em alguns campos de gás natural, formado pelo decaimento alfa de urânio e tório.',
    null, null,
  ],
  Li: [
    'The lightest metal and the strongest reducing agent among common metals: that pair of facts put it in rechargeable batteries.',
    'O metal mais leve e o redutor mais forte entre os metais comuns: esse par de fatos o colocou nas baterias recarregáveis.',
    'Spodumene in pegmatites and lithium brines in salt flats.',
    'Espodumênio em pegmatitos e salmouras de lítio em salares.',
    'Hard-rock lithium from pegmatites of the Jequitinhonha valley, Minas Gerais; battery-grade refining is the bottleneck.',
    'Lítio de rocha dura dos pegmatitos do Vale do Jequitinhonha, Minas Gerais; o refino grau bateria é o gargalo.',
  ],
  C: [
    'Graphite and diamond are both pure carbon. Identity is the element; behaviour is the structure.',
    'Grafite e diamante são ambos carbono puro. A identidade é o elemento; o comportamento é a estrutura.',
    'Carbonates, coal, oil, graphite, diamond and every living cell.',
    'Carbonatos, carvão, petróleo, grafite, diamante e toda célula viva.',
    'Amazon forest carbon, ethanol, pre-salt oil and graphite reserves tie this element to climate and industry at once.',
    'O carbono da floresta amazônica, o etanol, o petróleo do pré-sal e as reservas de grafita ligam este elemento ao clima e à indústria ao mesmo tempo.',
  ],
  N: [
    '78% of the air, yet plants starve without fixed nitrogen: the triple bond makes the gas almost inert.',
    '78% do ar, mas as plantas passam fome sem nitrogênio fixado: a ligação tripla torna o gás quase inerte.',
    'The atmosphere, nitrates and proteins.',
    'A atmosfera, nitratos e proteínas.',
    null, null,
  ],
  O: [
    'The most abundant element in the crust, about 46% by mass, mostly bound in silicates and oxides.',
    'O elemento mais abundante da crosta, cerca de 46% em massa, majoritariamente ligado em silicatos e óxidos.',
    'Air, water and oxide and silicate minerals everywhere.',
    'Ar, água e minerais óxidos e silicáticos em toda parte.',
    null, null,
  ],
  Na: [
    'Its flame is so intense that a trace of sweat on the wire can hide the lilac flame of potassium.',
    'Sua chama é tão intensa que um traço de suor no fio pode esconder a chama lilás do potássio.',
    'Seawater, rock salt and feldspars.',
    'Água do mar, sal-gema e feldspatos.',
    null, null,
  ],
  Al: [
    'Once a precious metal. Recycling it saves almost all the energy of primary production, because smelting is solidified electricity.',
    'Já foi metal precioso. Reciclá-lo economiza quase toda a energia da produção primária, porque fundi-lo é eletricidade solidificada.',
    'Bauxite, a laterite: aluminium concentrated because tropical rain carried almost everything else away.',
    'Bauxita, uma laterita: alumínio concentrado porque a chuva tropical levou quase todo o resto.',
    'Pará holds most Brazilian bauxite (Paragominas, Juruti, Trombetas); value rises steeply from bauxite to alumina to metal.',
    'O Pará concentra a maior parte da bauxita brasileira (Paragominas, Juruti, Trombetas); o valor sobe muito da bauxita para a alumina e para o metal.',
  ],
  Si: [
    'Oxygen plus silicon are about three quarters of the crust. Desert sand, however, is usually unfit for concrete: the grains are too round.',
    'Oxigênio mais silício são cerca de três quartos da crosta. Areia de deserto, porém, em geral não serve para concreto: os grãos são redondos demais.',
    'Quartz and silicate minerals; ultrapure quartz is a bottleneck for semiconductors.',
    'Quartzo e minerais silicáticos; o quartzo ultrapuro é um gargalo para semicondutores.',
    null, null,
  ],
  P: [
    'No substitute in agriculture and no second source: every crop needs phosphorus, and reserves are concentrated in a few countries.',
    'Sem substituto na agricultura e sem segunda fonte: toda lavoura precisa de fósforo, e as reservas se concentram em poucos países.',
    'Phosphate rock and apatite; in the body, bones, DNA and ATP.',
    'Rocha fosfática e apatita; no corpo, ossos, DNA e ATP.',
    'Brazil imports most of its fertilizer; phosphate and potash are strategic weak points.',
    'O Brasil importa a maior parte dos fertilizantes; fosfato e potássio são pontos fracos estratégicos.',
  ],
  K: [
    'Potassium-40 inside the body is a reminder that natural radioactivity is not optional.',
    'O potássio-40 dentro do corpo lembra que a radioatividade natural não é opcional.',
    'Evaporite salts such as sylvite, and feldspars.',
    'Sais evaporíticos como a silvinita, e feldspatos.',
    'The Autazes project in Amazonas would mine sylvite, the residue of an ancient evaporated sea; it is still a project, not production.',
    'O projeto de Autazes, no Amazonas, mineraria silvinita, resíduo de um mar antigo evaporado; ainda é projeto, não produção.',
  ],
  Ca: [
    'Chalk, limestone, marble, shells and bones are one element wearing different architectures.',
    'Giz, calcário, mármore, conchas e ossos são um elemento vestindo arquiteturas diferentes.',
    'Limestone, dolomite, gypsum and apatite.',
    'Calcário, dolomita, gipsita e apatita.',
    null, null,
  ],
  Ti: [
    'Strong as steel at little more than half the weight, and protected by its own oxide film.',
    'Forte como aço com pouco mais da metade do peso, e protegido pela própria película de óxido.',
    'Ilmenite and rutile, in hard rocks and beach sands.',
    'Ilmenita e rutilo, em rochas duras e areias de praia.',
    null, null,
  ],
  Cr: [
    'Ruby is aluminium oxide coloured by chromium; the same element makes stainless steel stainless.',
    'O rubi é óxido de alumínio colorido por cromo; o mesmo elemento torna o aço inoxidável inoxidável.',
    'Chromite in layered magmatic intrusions.',
    'Cromita em intrusões magmáticas acamadadas.',
    null, null,
  ],
  Mn: [
    'Essential in tiny amounts, harmful as inhaled dust: dose and route decide.',
    'Essencial em quantidades mínimas, prejudicial como poeira inalada: dose e via decidem.',
    'Sedimentary and lateritic ores, including Carajás; old Serra do Navio left an environmental legacy in Amapá.',
    'Minérios sedimentares e lateríticos, incluindo Carajás; a antiga Serra do Navio deixou um passivo ambiental no Amapá.',
    'Carajás, in Pará, is a major manganese province alongside iron and copper.',
    'Carajás, no Pará, é uma grande província de manganês ao lado de ferro e cobre.',
  ],
  Fe: [
    'The iron Brazil exports is, in part, rust from a primitive ocean: banded iron formations precipitated when photosynthesis oxygenated the seas.',
    'O ferro que o Brasil exporta é, em parte, ferrugem de um oceano primitivo: as formações ferríferas bandadas precipitaram quando a fotossíntese oxigenou os mares.',
    'Hematite and magnetite in banded iron formations; the core of the Earth is mostly iron and nickel.',
    'Hematita e magnetita em formações ferríferas bandadas; o núcleo da Terra é majoritariamente ferro e níquel.',
    'Quadrilátero Ferrífero (Minas Gerais) and Carajás (Pará) are the two great provinces; Mariana and Brumadinho are their tailings-dam legacies.',
    'O Quadrilátero Ferrífero (Minas Gerais) e Carajás (Pará) são as duas grandes províncias; Mariana e Brumadinho são seus passivos de barragens de rejeitos.',
  ],
  Co: [
    'The centre of vitamin B12 is a single cobalt atom; the same element is a battery bottleneck.',
    'O centro da vitamina B12 é um único átomo de cobalto; o mesmo elemento é um gargalo das baterias.',
    'By-product of nickel and copper mining, concentrated in the Congo.',
    'Subproduto da mineração de níquel e cobre, concentrado no Congo.',
    null, null,
  ],
  Ni: [
    'Lateritic nickel is another child of tropical weathering: rain removes the soluble and leaves the metal behind.',
    'O níquel laterítico é outro filho do intemperismo tropical: a chuva remove o solúvel e deixa o metal para trás.',
    'Sulfide ores from magmatic segregation and laterites over ultramafic rocks.',
    'Minérios sulfetados de segregação magmática e lateritas sobre rochas ultramáficas.',
    'Brazil holds large lateritic nickel resources; refining into battery chemicals is the challenge.',
    'O Brasil tem grandes recursos de níquel laterítico; transformar em químicos de bateria é o desafio.',
  ],
  Cu: [
    'Electrolytic refining of copper hides silver, gold, selenium and tellurium in its anode slime: rare elements as by-products.',
    'O refino eletrolítico do cobre esconde prata, ouro, selênio e telúrio na lama anódica: elementos raros como subprodutos.',
    'Chalcopyrite and bornite in porphyry and IOCG deposits.',
    'Calcopirita e bornita em depósitos pórfiro e IOCG.',
    'Salobo, in Carajás, is an iron-oxide copper-gold deposit more than 2.5 billion years old.',
    'Salobo, em Carajás, é um depósito de óxido de ferro-cobre-ouro com mais de 2,5 bilhões de anos.',
  ],
  Zn: [
    'Galvanizing is planned sacrifice: zinc corrodes so steel does not, even at a scratch.',
    'Galvanizar é sacrifício planejado: o zinco corrói para o aço não corroer, inclusive no risco da camada.',
    'Sphalerite in hydrothermal and sedimentary deposits.',
    'Esfalerita em depósitos hidrotermais e sedimentares.',
    null, null,
  ],
  Ga: [
    'Melts in the hand, yet gallium nitride and arsenide run power electronics and LEDs. Supply is a by-product of alumina.',
    'Derrete na mão, mas nitreto e arseneto de gálio movem eletrônica de potência e LEDs. O suprimento é subproduto da alumina.',
    'Trace element in bauxite and zinc ores; recovered during refining.',
    'Elemento-traço em bauxita e minérios de zinco; recuperado durante o refino.',
    null, null,
  ],
  As: [
    'Historic poison, semiconductor partner in gallium arsenide, and a controlled medicine for one type of leukaemia: form decides.',
    'Veneno histórico, parceiro semicondutor no arseneto de gálio e medicamento controlado para um tipo de leucemia: a forma decide.',
    'Arsenopyrite and other sulfides; groundwater in some sedimentary basins.',
    'Arsenopirita e outros sulfetos; águas subterrâneas em algumas bacias sedimentares.',
    null, null,
  ],
  Br: [
    'One of only two elements liquid at room temperature, and the first letters of a famous television title card.',
    'Um de apenas dois elementos líquidos à temperatura ambiente, e as primeiras letras de uma famosa abertura de série de TV.',
    'Seawater and brines; extracted by oxidation with chlorine.',
    'Água do mar e salmouras; extraído por oxidação com cloro.',
    null, null,
  ],
  Rb: [
    'Named for the deep-red lines that revealed it: rubidus, dark red.',
    'Nomeado pelas linhas vermelho-escuras que o revelaram: rubidus, vermelho-escuro.',
    'Trace in potassium minerals and pegmatites.',
    'Traço em minerais de potássio e pegmatitos.',
    null, null,
  ],
  Sr: [
    'Strontium follows calcium into bone, which is why strontium-90 from fallout was a health concern.',
    'O estrôncio segue o cálcio até o osso, e por isso o estrôncio-90 de precipitação radioativa foi uma preocupação de saúde.',
    'Celestite and strontianite; red colour in fireworks and flame tests.',
    'Celestita e estroncianita; cor vermelha em fogos e testes de chama.',
    null, null,
  ],
  Nb: [
    'Brazil dominates world niobium because Araxá and Catalão are carbonatites: rare carbonate magmas rich in this element.',
    'O Brasil domina o nióbio mundial porque Araxá e Catalão são carbonatitos: magmas carbonáticos raros ricos neste elemento.',
    'Pyrochlore in carbonatites; columbite-tantalite in pegmatites.',
    'Pirocloro em carbonatitos; columbita-tantalita em pegmatitos.',
    'Morro dos Seis Lagos, in Amazonas, holds a huge niobium concentration that is not exploitable under current conservation and Indigenous-land overlaps.',
    'O Morro dos Seis Lagos, no Amazonas, guarda uma enorme concentração de nióbio não explorável nas atuais sobreposições de conservação e terra indígena.',
  ],
  Tc: [
    'The first element made artificially, and technetium-99m now supports much of nuclear medicine.',
    'O primeiro elemento produzido artificialmente, e o tecnécio-99m hoje sustenta grande parte da medicina nuclear.',
    'No natural stockpile; produced from molybdenum-99 generators and in reactors.',
    'Sem estoque natural; produzido a partir de geradores de molibdênio-99 e em reatores.',
    'IPEN is Brazil’s national producer of technetium-99m generators, historically dependent on imported molybdenum-99.',
    'O IPEN é o produtor nacional de geradores de tecnécio-99m, historicamente dependente de molibdênio-99 importado.',
  ],
  Ag: [
    'The best electrical conductor of all metals, and a photographic and antimicrobial agent before it was a coin.',
    'O melhor condutor elétrico entre os metais, e agente fotográfico e antimicrobiano antes de ser moeda.',
    'Native silver and silver-bearing galena; mostly a by-product of lead, zinc and copper.',
    'Prata nativa e galena argentífera; majoritariamente subproduto de chumbo, zinco e cobre.',
    null, null,
  ],
  Sn: [
    'Ten stable isotopes, more than any other element.',
    'Dez isótopos estáveis, mais que qualquer outro elemento.',
    'Cassiterite in granites, pegmatites and placer deposits.',
    'Cassiterita em granitos, pegmatitos e depósitos de placer.',
    'Pitinga, in Presidente Figueiredo, Amazonas, is a multi-metal complex of tin, niobium, tantalum and heavy rare earths.',
    'Pitinga, em Presidente Figueiredo, Amazonas, é um complexo multimineral de estanho, nióbio, tântalo e terras raras pesadas.',
  ],
  I: [
    'Concentrated by the thyroid, which is why iodine-131 is both a medicine and a fallout risk.',
    'Concentrado pela tireoide, e por isso o iodo-131 é ao mesmo tempo medicamento e risco de precipitação radioativa.',
    'Seawater, seaweed and nitrate deposits; added to table salt.',
    'Água do mar, algas e depósitos de nitrato; adicionado ao sal de cozinha.',
    null, null,
  ],
  Cs: [
    'Named for sky-blue spectral lines, and its atom defines the second.',
    'Nomeado pelas linhas espectrais azul-celeste, e seu átomo define o segundo.',
    'Pollucite in rare pegmatites.',
    'Polucita em pegmatitos raros.',
    null, null,
  ],
  Ba: [
    'Barium sulfate is so insoluble that it can be swallowed for X-ray contrast, while soluble barium salts are toxic.',
    'O sulfato de bário é tão insolúvel que pode ser engolido para contraste de raios X, enquanto sais solúveis de bário são tóxicos.',
    'Barite and witherite; green colour in fireworks.',
    'Barita e witherita; cor verde em fogos de artifício.',
    null, null,
  ],
  Nd: [
    'Neodymium-iron-boron magnets are the strongest permanent magnets known; dysprosium and terbium help them survive heat.',
    'Ímãs de neodímio-ferro-boro são os ímãs permanentes mais fortes conhecidos; disprósio e térbio os ajudam a suportar calor.',
    'Monazite, bastnasite and ion-adsorption clays.',
    'Monazita, bastnaesita e argilas de adsorção iônica.',
    'Brazil holds one of the world’s largest rare-earth bases, but separated production remains tiny beside China’s refining.',
    'O Brasil tem uma das maiores bases mundiais de terras raras, mas a produção separada segue mínima diante do refino chinês.',
  ],
  Eu: [
    'Europium is a fingerprint of the r-process: astronomers read it in stars to measure neutron-capture enrichment.',
    'O európio é uma impressão digital do processo r: astrônomos o leem nas estrelas para medir enriquecimento por captura de nêutrons.',
    'Rare-earth ores, in small proportion.',
    'Minérios de terras raras, em pequena proporção.',
    null, null,
  ],
  Hf: [
    'Chemically almost identical to zirconium, which is why separating the two mattered for nuclear reactors.',
    'Quimicamente quase idêntico ao zircônio, e por isso separar os dois importou para reatores nucleares.',
    'By-product of zirconium refining.',
    'Subproduto do refino de zircônio.',
    null, null,
  ],
  Ta: [
    'Capacitors in every phone rely on tantalum oxide; supply often follows tin and niobium mining.',
    'Capacitores em todo celular dependem de óxido de tântalo; o suprimento costuma acompanhar a mineração de estanho e nióbio.',
    'Columbite-tantalite in pegmatites.',
    'Columbita-tantalita em pegmatitos.',
    'Pitinga, in Amazonas, also carries tantalum with its tin and niobium.',
    'Pitinga, no Amazonas, também carrega tântalo com seu estanho e nióbio.',
  ],
  W: [
    'The highest melting point of all metals; tungsten carbide cuts steel.',
    'O maior ponto de fusão entre os metais; o carboneto de tungstênio corta aço.',
    'Wolframite and scheelite in hydrothermal veins.',
    'Volframita e scheelita em veios hidrotermais.',
    null, null,
  ],
  Pt: [
    'Catalyst, jewellery and the kilogram’s old neighbour: platinum resists corrosion almost completely.',
    'Catalisador, joalheria e vizinho antigo do quilograma: a platina resiste à corrosão quase completamente.',
    'Layered magmatic intrusions such as Bushveld, with the other platinum-group metals.',
    'Intrusões magmáticas acamadadas como Bushveld, com os outros metais do grupo da platina.',
    null, null,
  ],
  Au: [
    'Gold needed a neutron-rich catastrophe, not ordinary stellar fusion: neutron-star mergers are a confirmed source.',
    'O ouro exigiu uma catástrofe rica em nêutrons, não fusão estelar comum: fusões de estrelas de nêutrons são uma fonte confirmada.',
    'Native gold in hydrothermal veins and river placers; the river does the concentrating.',
    'Ouro nativo em veios hidrotermais e placeres de rio; o rio faz a concentração.',
    'Amazon gold mining with mercury leaves methylmercury in fish; Serra Pelada became a global image of the rush.',
    'O garimpo de ouro amazônico com mercúrio deixa metilmercúrio nos peixes; Serra Pelada virou imagem global da corrida.',
  ],
  Hg: [
    'Liquid because of relativity: heavy atoms need Einstein to explain their chemistry.',
    'Líquido por causa da relatividade: átomos pesados precisam de Einstein para explicar sua química.',
    'Cinnabar in low-temperature hydrothermal deposits.',
    'Cinábrio em depósitos hidrotermais de baixa temperatura.',
    'Mercury used to amalgamate Amazon gold reaches air, rivers and fish as methylmercury.',
    'O mercúrio usado para amalgamar ouro amazônico chega ao ar, aos rios e aos peixes como metilmercúrio.',
  ],
  Pb: [
    'The heaviest element with stable isotopes, and the end of the uranium and thorium decay chains.',
    'O elemento mais pesado com isótopos estáveis, e o fim das cadeias de decaimento do urânio e do tório.',
    'Galena in hydrothermal and sedimentary deposits.',
    'Galena em depósitos hidrotermais e sedimentares.',
    null, null,
  ],
  Po: [
    'Named by Marie Curie for Poland, then absent from the map of Europe.',
    'Nomeado por Marie Curie em homenagem à Polônia, então ausente do mapa da Europa.',
    'Trace step in the uranium decay chain; produced artificially for research.',
    'Etapa-traço na cadeia de decaimento do urânio; produzido artificialmente para pesquisa.',
    null, null,
  ],
  Rn: [
    'A noble gas that is not harmless: radon accumulating indoors is a relevant cause of lung cancer.',
    'Um gás nobre que não é inofensivo: o radônio acumulado em ambientes fechados é causa relevante de câncer de pulmão.',
    'Generated continuously by radium decay in rocks and soils, and able to seep into buildings.',
    'Gerado continuamente pelo decaimento do rádio em rochas e solos, e capaz de infiltrar-se em construções.',
    null, null,
  ],
  Ra: [
    'Once painted onto watch dials by workers who were not told it was radioactive.',
    'Já foi pintado em mostradores de relógio por trabalhadoras a quem não disseram que era radioativo.',
    'Trace in uranium ores, as a decay-chain step.',
    'Traço em minérios de urânio, como etapa da cadeia de decaimento.',
    null, null,
  ],
  Th: [
    'More abundant than uranium and a possible nuclear fuel, but its chain produces hard gamma emitters.',
    'Mais abundante que o urânio e possível combustível nuclear, mas sua cadeia produz emissores gama intensos.',
    'Monazite sands and rare-earth ores.',
    'Areias monazíticas e minérios de terras raras.',
    'Brazilian monazite sands carry thorium with rare earths.',
    'Areias monazíticas brasileiras carregam tório com terras raras.',
  ],
  U: [
    'Oklo, in Gabon, ran natural fission reactors about two billion years ago, when uranium-235 was more abundant.',
    'Oklo, no Gabão, sustentou reatores naturais de fissão há cerca de dois bilhões de anos, quando o urânio-235 era mais abundante.',
    'Uraninite in hydrothermal, sandstone and IOCG deposits.',
    'Uraninita em depósitos hidrotermais, areníticos e IOCG.',
    'Caetité, Bahia, is the active Brazilian uranium mine; Santa Quitéria, Ceará, associates uranium with phosphate and remains in licensing dispute.',
    'Caetité, na Bahia, é a mina de urânio brasileira ativa; Santa Quitéria, no Ceará, associa urânio a fosfato e segue em disputa de licenciamento.',
  ],
  Pu: [
    'Plutonium-238, warm from its own decay, powers deep-space probes where sunlight is too weak.',
    'O plutônio-238, quente pelo próprio decaimento, alimenta sondas do espaço profundo onde a luz do Sol é fraca demais.',
    'Produced in reactors; only traces occur naturally in uranium ores.',
    'Produzido em reatores; apenas traços ocorrem naturalmente em minérios de urânio.',
    null, null,
  ],
  Am: [
    'Americium-241 sits inside many smoke detectors: an artificial element in the ceiling of the house.',
    'O amerício-241 está dentro de muitos detectores de fumaça: um elemento artificial no teto da casa.',
    'Produced in reactors from plutonium.',
    'Produzido em reatores a partir de plutônio.',
    null, null,
  ],
  Og: [
    'Made by fusing calcium-48 into californium-249: a few atoms, each living less than a millisecond. Any picture of a sample would be fiction.',
    'Produzido fundindo cálcio-48 em califórnio-249: poucos átomos, cada um vivendo menos de um milissegundo. Qualquer imagem de amostra seria ficção.',
    'No natural occurrence and no macroscopic sample; identified only by decay chains.',
    'Sem ocorrência natural e sem amostra macroscópica; identificado apenas por cadeias de decaimento.',
    null, null,
  ],
};

const FLAME = {
  Li: ['crimson-red', 'vermelho-carmim'],
  Na: ['intense yellow', 'amarelo intenso'],
  K: ['lilac', 'lilás'],
  Ca: ['orange-red', 'laranja-avermelhado'],
  Sr: ['crimson-red', 'vermelho-carmim'],
  Ba: ['yellow-green', 'verde-amarelado'],
  Cu: ['green to blue-green', 'verde a azul-esverdeado'],
  Rb: ['red-violet', 'vermelho-violeta'],
  Cs: ['blue-violet', 'azul-violeta'],
};

function identification(e, pt) {
  const i = pt ? 1 : 0;
  if (FLAME[e.s])
    return pt
      ? `Teste de chama ${FLAME[e.s][i]}; confirmação por linhas espectrais, XRF ou ICP-MS.`
      : `Flame test ${FLAME[e.s][i]}; confirm by spectral lines, XRF or ICP-MS.`;
  if (e.n >= 104)
    return pt
      ? 'Sem chama, XRF comum ou frasco de amostra: identificado por cadeias de decaimento alfa e fissão espontânea em detector.'
      : 'No flame, ordinary XRF or sample vial: identified by alpha-decay chains and spontaneous fission in a detector.';
  if (e.cat === 'noble')
    return pt
      ? 'Linhas de emissão em descarga elétrica e espectrometria de massa; a cor da descarga não é a cor do gás em repouso.'
      : 'Emission lines in an electrical discharge and mass spectrometry; discharge colour is not the colour of the resting gas.';
  if (e.n >= 83)
    return pt
      ? 'Assinatura radioativa: tipo de emissão, meia-vida e cadeia de decaimento, além de espectrometria de massa.'
      : 'Radioactive signature: emission type, half-life and decay chain, plus mass spectrometry.';
  return pt
    ? 'Linhas espectrais características (emissão/absorção), raios X característicos (XRF/EDS) e espectrometria de massa (ICP-MS) para traços e isótopos.'
    : 'Characteristic spectral lines (emission/absorption), characteristic X-rays (XRF/EDS) and mass spectrometry (ICP-MS) for traces and isotopes.';
}

function imageHonesty(e, pt) {
  if (e.n >= 104)
    return pt
      ? 'Não existe amostra macroscópica para fotografar; qualquer imagem é ilustração, modelo ou registro de detector.'
      : 'There is no macroscopic sample to photograph; any image is an illustration, a model or a detector record.';
  if (e.n >= 95 || e.s === 'Tc' || e.s === 'Pm')
    return pt
      ? 'Imagens abertas tendem a ser ilustrações ou substitutas; exigir fonte, autor, licença e legenda da natureza da imagem.'
      : 'Open images tend to be illustrations or substitutes; require source, author, licence and a caption stating the nature of the image.';
  return pt
    ? 'Mineral, composto, liga e objeto não são amostra pura: a legenda deve declarar natureza, pureza, forma física e licença.'
    : 'A mineral, compound, alloy or object is not a pure sample: the caption must state nature, purity, physical form and licence.';
}

// Occurrence must never contradict the origin row: category is not
// evidence of natural occurrence for synthetic or decay-only elements.
function occurrence(e, pt) {
  const highlight = HIGHLIGHTS[e.s];
  if (highlight && highlight[2 + (pt ? 1 : 0)])
    return highlight[2 + (pt ? 1 : 0)];
  if (e.n >= 104)
    return pt
      ? 'Sem ocorrência natural e sem minério: produzido poucos átomos por vez em aceleradores e identificado por suas cadeias de decaimento.'
      : 'No natural occurrence and no ore: made a few atoms at a time in accelerators and identified by its decay chains.';
  if (e.n >= 95)
    return pt
      ? 'Produzido em reatores e laboratórios; sem ocorrência natural aproveitável nem estoque natural.'
      : 'Produced in reactors and laboratories; no usable natural occurrence and no natural stockpile.';
  if (e.n >= 93)
    return pt
      ? 'Produzido em reatores; apenas traços ocorrem naturalmente em minérios de urânio.'
      : 'Produced in reactors; only traces occur naturally in uranium ores.';
  if (e.n === 43 || e.n === 61)
    return pt
      ? 'Sem estoque natural: traços por fissão do urânio e produção artificial para medicina e pesquisa.'
      : 'No natural stockpile: traces from uranium fission, and artificial production for medicine and research.';
  if (e.n === 85 || e.n === 87 || e.n === 89 || e.n === 91)
    return pt
      ? 'Apenas traços, como etapa das cadeias de decaimento do urânio e do tório; sem minério próprio.'
      : 'Traces only, as a step in the uranium and thorium decay chains; no ore of its own.';
  return OCCURRENCE_BY_CATEGORY[e.cat][pt ? 1 : 0];
}

export function atlasRows(e, pt = false) {
  const i = pt ? 1 : 0;
  const word = (en, br) => (pt ? br : en);
  const highlight = HIGHLIGHTS[e.s];
  const rows = [
    [word('Cosmic origin', 'Origem cósmica'), ORIGINS[originCode(e)][i]],
    [word('Where it is found', 'Onde é encontrado'), occurrence(e, pt)],
    [word('Identification', 'Identificação'), identification(e, pt)],
    [word('Image honesty', 'Honestidade da imagem'), imageHonesty(e, pt)],
  ];
  if (highlight && highlight[i])
    rows.push([word('Curiosity', 'Curiosidade'), highlight[i]]);
  if (highlight && highlight[4 + i])
    rows.push([word('Brazil and the Amazon', 'Brasil e Amazônia'), highlight[4 + i]]);
  return rows;
}

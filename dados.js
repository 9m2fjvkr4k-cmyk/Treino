/* DADOS INICIAIS: o que o app já traz pronto.
   Alimento: [código, nome, calorias em 100 g, nome da porção, gramas da porção]
   Os valores são médias aproximadas. O rótulo do produto sempre vale mais. */
const ALIMENTOS = [
  ['arroz','Arroz branco cozido',128,'colher de sopa cheia',25],
  ['arrozint','Arroz integral cozido',124,'colher de sopa cheia',25],
  ['feijao','Feijão carioca cozido',76,'colher de sopa cheia',25],
  ['feijaopreto','Feijão preto cozido',77,'colher de sopa cheia',25],
  ['graobico','Grão-de-bico cozido',164,'colher de sopa cheia',25],
  ['macarrao','Macarrão cozido',158,'colher de sopa cheia',25],
  ['batata','Batata inglesa cozida',52,'unidade média',140],
  ['mandioca','Mandioca (macaxeira) cozida',125,'colher de sopa cheia',30],
  ['farinha','Farinha de mandioca',365,'colher de sopa',16],
  ['pao','Pão francês',300,'unidade',50],
  ['paoint','Pão de forma integral',253,'fatia',25],
  ['aveia','Aveia em flocos',394,'colher de sopa',15],
  ['granola','Granola',420,'colher de sopa',15],
  ['frango','Peito de frango grelhado',159,'filé médio',100],
  ['patinho','Patinho grelhado',219,'bife pequeno',80],
  ['moida','Carne moída refogada',212,'colher de sopa cheia',25],
  ['ovo','Ovo cozido',146,'unidade',50],
  ['ovofrito','Ovo frito',240,'unidade',50],
  ['peru','Peito de peru',105,'fatia',15],
  ['presunto','Presunto',94,'fatia',15],
  ['leite','Leite integral',61,'copo',200],
  ['leitedes','Leite desnatado',35,'copo',200],
  ['iogurte','Iogurte natural',51,'pote',170],
  ['minas','Queijo minas frescal',264,'fatia',30],
  ['mucarela','Queijo muçarela',330,'fatia',20],
  ['requeijao','Requeijão',257,'colher de sopa',30],
  ['whey','Whey protein em pó',400,'dosador',30],
  ['banana','Banana-prata',98,'unidade',70],
  ['maca','Maçã',56,'unidade',130],
  ['mamao','Mamão papaia',40,'unidade',280],
  ['laranja','Laranja',37,'unidade',140],
  ['manga','Manga',68,'unidade',240],
  ['melancia','Melancia',33,'fatia',200],
  ['morango','Morango',30,'unidade',12],
  ['uva','Uva',53,'unidade',8],
  ['abacate','Abacate',96,'colher de sopa',45],
  ['acai','Açaí, polpa sem açúcar',58,'tigela',200],
  ['acaidoce','Açaí com xarope de guaraná',110,'tigela',200],
  ['alface','Alface',11,'folha',10],
  ['tomate','Tomate',15,'unidade',90],
  ['cenoura','Cenoura cozida',30,'colher de sopa cheia',25],
  ['brocolis','Brócolis cozido',25,'ramo',30],
  ['abobora','Abóbora cozida',48,'colher de sopa cheia',30],
  ['abobrinha','Abobrinha cozida',15,'colher de sopa cheia',30],
  ['chuchu','Chuchu cozido',17,'colher de sopa cheia',30],
  ['couveflor','Couve-flor cozida',19,'ramo',30],
  ['beterraba','Beterraba cozida',32,'colher de sopa cheia',25],
  ['couve','Couve refogada',90,'colher de sopa cheia',20],
  ['repolho','Repolho cru picado',17,'colher de sopa cheia',10],
  ['pepino','Pepino',10,'fatia',5],
  ['frangodesf','Frango cozido desfiado',163,'colher de sopa cheia',20],
  ['lombo','Lombo de porco assado',210,'fatia média',80],
  ['caju','Castanha-de-caju',570,'unidade',2],
  ['azeite','Azeite de oliva',884,'colher de chá',4],
  ['manteiga','Manteiga',726,'ponta de faca',5],
  ['castanha','Castanha-do-pará',643,'unidade',4],
  ['acucar','Açúcar',387,'colher de chá',5],
  ['sucolaranja','Suco de laranja natural',33,'copo',200],
  ['refri','Refrigerante de cola',34,'lata',350],
  ['cerveja','Cerveja',41,'lata',350],
  ['pizza','Pizza de muçarela',280,'fatia',110],
  ['chocolate','Chocolate ao leite',540,'quadradinho',6],
];
const TIPOS = ['Café da manhã','Almoço','Lanche','Jantar'];

/* Refeição: [nome, em qual momento, [[código do alimento, gramas], ...]] */
/* Cada momento tem opções com calorias parecidas. Uma de cada dá perto de 1.100.
   Aqui o número é a QUANTIDADE da porção escrita na lista de alimentos: ['arroz',4] = 4 colheres de sopa cheias. */
const REFEICOES = [
  ['Pão integral com ovo e mamão','Café da manhã',[['paoint',2],['ovo',1],['mamao',.5]]],
  ['Pão francês com ovo e banana','Café da manhã',[['pao',1],['ovo',1],['banana',.5]]],
  ['Iogurte com aveia e banana','Café da manhã',[['iogurte',1],['aveia',1.5],['banana',1]]],
  ['Dois ovos com pão integral e mamão','Café da manhã',[['ovo',2],['paoint',1],['mamao',.5]]],
  ['Arroz, feijão, frango e salada','Almoço',[['arroz',4],['feijao',4],['frango',1],['alface',5],['tomate',1]]],
  ['Arroz, feijão-preto, carne moída e salada','Almoço',[['arroz',4],['feijaopreto',4],['moida',3],['alface',5],['tomate',1]]],
  ['Arroz integral, feijão, bife e brócolis','Almoço',[['arrozint',3],['feijao',4],['patinho',1],['tomate',1],['alface',5],['brocolis',2]]],
  ['Macarrão com carne moída e legumes','Almoço',[['macarrao',4],['moida',3],['tomate',1],['brocolis',3],['cenoura',2]]],
  ['Iogurte com maçã','Lanche',[['iogurte',1],['maca',1]]],
  ['Banana com castanhas','Lanche',[['banana',1],['castanha',3]]],
  ['Vitamina de banana com morango','Lanche',[['leitedes',1],['banana',1],['morango',3]]],
  ['Pão integral com queijo minas','Lanche',[['paoint',1],['minas',1]]],
  ['Ovos com pão integral e salada','Jantar',[['ovo',2],['paoint',2],['alface',5],['tomate',1],['cenoura',2]]],
  ['Frango com batata e brócolis','Jantar',[['frango',1],['batata',1.5],['brocolis',3],['azeite',1]]],
  ['Carne moída com mandioca e salada','Jantar',[['moida',3],['mandioca',4],['alface',5],['tomate',1]]],
  ['Frango com arroz e legumes','Jantar',[['frango',1],['arroz',3],['cenoura',4],['brocolis',3]]],
];

/* SUBSTITUIÇÕES: alimentos da mesma linha podem trocar entre si. O app calcula a quantidade com calorias parecidas. */
const TROCAS = [
  ['arroz','arrozint','macarrao','batata','mandioca'],
  ['feijao','feijaopreto','graobico'],
  ['frango','frangodesf','patinho','moida','lombo','ovo'],
  ['ovo','minas','mucarela','requeijao','peru'],
  ['pao','paoint','aveia','granola'],
  ['iogurte','leite','leitedes'],
  ['banana','maca','mamao','laranja','manga','melancia','morango','uva'],
  ['castanha','caju','abacate'],
  ['azeite','manteiga'],
];
/* Verduras e legumes têm poucas calorias, então a troca usa uma porção comum de cada um */
const VERDURAS = { alface: 5, tomate: 1, pepino: 8, repolho: 4, brocolis: 3, couveflor: 3, cenoura: 3, beterraba: 3, abobora: 3, abobrinha: 4, chuchu: 4, couve: 2 };

const META = 1100; // valor passado pelo nutricionista

/* Treino: [nome, [[exercício, séries, repetições ou tempo], ...]] */
const CARDIO = ['Cardio: esteira, bicicleta ou elíptico',1,'20 min'];
const TREINOS = [
  ['Treino A',[['Leg press',3,'10 a 12'],['Supino na máquina',3,'10 a 12'],['Remada baixa',3,'10 a 12'],['Elevação lateral',2,'12 a 15'],['Prancha',3,'20 a 30 s'],CARDIO]],
  ['Treino B',[['Levantamento terra romeno com halteres',3,'10 a 12'],['Puxada na frente',3,'10 a 12'],['Desenvolvimento com halteres',3,'10 a 12'],['Cadeira extensora',2,'12 a 15'],['Rosca direta',2,'10 a 12'],CARDIO]],
  ['Treino C',[['Agachamento com halter',3,'10 a 12'],['Supino inclinado com halteres',3,'10 a 12'],['Remada com halter',3,'10 a 12'],['Elevação pélvica',3,'10 a 12'],['Tríceps na polia',2,'12 a 15'],CARDIO]],
  ['Só cardio leve',[['Caminhada ou bicicleta, em ritmo leve',1,'20 min']]],
];
/* Qual treino em cada dia, de domingo a sábado. null = descanso */
const SEMANA = [null,0,3,1,3,2,3];

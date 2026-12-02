/**
 * Conteúdo do guia "Inventário na prática".
 *
 * Texto das páginas = documento "Guia de Inventário Lima Ferreira" (sem alterações).
 * Páginas marcadas com `novo: true` foram ACRESCENTADAS na diagramação
 * (visão geral, erros comuns e glossário) e usam só informações já presentes
 * no documento original — revisar antes de publicar.
 *
 * Marcação: **negrito**. "R$ " ganha espaço não separável automaticamente.
 */

const WHATSAPP_NUMBER = '5561998344706';
const WHATSAPP_URL =
  'https://wa.me/' + WHATSAPP_NUMBER +
  '?text=Ol%C3%A1%21%20Li%20o%20guia%20de%20invent%C3%A1rio%20e%20gostaria%20de%20orienta%C3%A7%C3%A3o.';

const meta = {
  titulo: 'Inventário na prática',
  subtitulo: 'Da certidão de óbito à transferência dos bens. Saiba o que reunir e o que fazer em cada etapa.',
  autor: 'Lima Ferreira Advogados',
  whatsappUrl: WHATSAPP_URL,
  chips: ['8 etapas', '4 dúvidas práticas', 'Glossário', 'Checklist'],
};

/** Ordem = ordem das páginas no PDF. */
const pages = [
  { id: 'capa', type: 'cover' },

  { id: 'sumario', type: 'toc' },

  {
    id: 'intro', type: 'chapter',
    kicker: 'Antes de começar', title: 'O que o inventário resolve', numbered: false,
    sections: [
      { h: 'O que ele resolve', p: 'O inventário identifica os herdeiros, reúne os bens e as dívidas de quem faleceu e formaliza a divisão do que sobrar. Essa divisão se chama **partilha**.' },
      { h: 'Quando começar', p: 'A regra geral prevê **dois meses a partir do falecimento** para iniciar. Se já passou, ainda é possível abrir. Confira os prazos do imposto e possíveis multas no local competente.' },
      { h: 'Por que isso importa na prática', p: 'Se a casa ainda está no nome de quem faleceu, o documento final do inventário permite levar a partilha ao registro de imóveis.' },
    ],
    destaque: { grande: '2 meses', texto: 'de prazo geral para iniciar, a contar do falecimento.' },
    help: 'Verificar a situação dos bens, os prazos aplicáveis e o caminho para regularizar os registros.',
  },

  {
    id: 'mapa', type: 'map', novo: true,
    kicker: 'Visão geral', title: 'O caminho em sete passos',
    intro: 'Toque em um passo para ir direto à página.',
    nodes: [
      { t: 'Organizar a situação', d: 'Certidão, pasta e pontos de atenção', to: ['e1'] },
      { t: 'Identificar quem participa', d: 'Herdeiros, vínculos e documentos', to: ['e2'] },
      { t: 'Listar bens e dívidas', d: 'Imóveis, veículos, contas e dívidas', to: ['e3', 'e4'] },
      { t: 'Escolher a via', d: 'Cartório ou Justiça: o que decide', to: ['e5'] },
      { t: 'Seguir o caminho escolhido', d: 'Escritura ou processo judicial', to: ['e6a', 'e6b'] },
      { t: 'Prever imposto e despesas', d: 'ITCMD, honorários e registros', to: ['e7'] },
      { t: 'Partilhar e registrar', d: 'Documento final e registros', to: ['e8'] },
    ],
    help: 'Se você não sabe em que etapa está, envie um resumo do caso e o escritório indica por onde começar.',
  },

  {
    id: 'e1', type: 'chapter',
    kicker: 'Etapa 1 — Primeiros dias', title: 'Primeiro, organize a situação', numbered: true,
    sections: [
      { h: 'Separe a certidão de óbito', p: 'Procure o cartório do registro civil onde o óbito foi registrado. Guarde a certidão, a data de falecimento e o último endereço da pessoa.' },
      { h: 'Monte uma pasta para a família', p: 'Crie três divisões no celular: **Pessoas, Bens e Dívidas**. Tire fotos legíveis dos documentos e registre o que ainda falta.' },
      { h: 'Anote os pontos que podem mudar o caminho', p: 'Há companheiro sem escritura, herdeiro menor, testamento ou conflito sobre um imóvel? Leve essas informações desde a primeira conversa.' },
    ],
    help: 'Orientar o início, conferir os prazos e identificar quais documentos faltam.',
  },

  {
    id: 'e2', type: 'chapter',
    kicker: 'Etapa 2 — Família', title: 'Identifique quem deve participar', numbered: true,
    sections: [
      { h: 'Faça uma lista com os vínculos', p: 'Anote nomes, contatos e parentesco. Informe se havia casamento ou união estável. Se um filho já faleceu, avise se ele deixou filhos.' },
      { h: 'Junte os documentos básicos', p: 'Separe identidade, CPF e certidões de nascimento ou casamento. Para menor, inclua os documentos de quem o representa. Se houver pacto, contrato de união estável ou testamento, indique onde está.' },
      { h: 'Algum familiar está sem contato?', p: 'Registre o último endereço ou telefone que você tem. A falta de contato e a falta de acordo são situações diferentes e ajudam a definir o próximo passo.' },
    ],
    help: 'Conferir os vínculos de família e orientar como incluir os interessados no procedimento.',
  },

  {
    id: 'e3', type: 'chapter',
    kicker: 'Etapa 3 — Patrimônio', title: 'Faça a lista dos bens', numbered: true,
    sections: [
      { h: 'Casa, apartamento ou terreno', p: 'Peça a matrícula atualizada no registro de imóveis. Junte IPTU, contrato de compra e financiamento, se houver. Se for imóvel rural, reúna os papéis que tiver, como ITR e CCIR.' },
      { h: 'Carro, contas e investimentos', p: 'Separe o documento do veículo e anote placa e financiamento. Liste os bancos e corretoras conhecidos. Se tiver extratos da época do óbito, guarde-os.' },
      { h: 'Empresa e outros direitos', p: 'Se a pessoa era sócia, separe o contrato social e as alterações. Anote também créditos a receber e bens sem registro regularizado.' },
    ],
    help: 'Cruzar a lista com os documentos e indicar como buscar os dados que faltam.',
  },

  {
    id: 'e4', type: 'chapter',
    kicker: 'Etapa 4 — Obrigações', title: 'Levante dívidas e despesas', numbered: true,
    sections: [
      { h: 'Liste o que estava em aberto', p: 'Inclua financiamento, empréstimo, condomínio, tributos e outras cobranças. Registre o nome do credor, o valor aproximado e o vencimento.' },
      { h: 'Peça o saldo e separe o contrato', p: 'Se houver financiamento, verifique se existe seguro ligado ao contrato. Informe se outra pessoa assinou como devedora ou garantidora.' },
      { h: 'Guarde os comprovantes', p: 'Organize boletos, mensagens de cobrança e recibos de despesas pagas pela família. Anote quem pagou e por quê.' },
    ],
    help: 'Conferir o que é dívida do espólio e o que exige análise separada de contrato ou garantia.',
  },

  {
    id: 'e5', type: 'chapter',
    kicker: 'Etapa 5 — Escolha a via', title: 'Em cartório ou na Justiça?', numbered: false,
    sections: [
      { h: 'Cartório', p: 'Pode ser uma opção quando há acordo e o caso atende às regras do CNJ. A família precisa ser assistida por advogado ou defensor público.' },
      { h: 'Justiça', p: 'É o caminho quando uma disputa impede o acordo. Também pode ser necessária para resolver questões que exigem decisão judicial.' },
      { h: 'Tem testamento?', p: 'Informe isso logo no início. Em algumas situações, a escritura em cartório é possível depois de autorização judicial e do cumprimento das condições do CNJ.' },
    ],
    help: 'Analisar a situação da família e explicar qual via é possível e quais etapas vêm depois.',
  },

  {
    id: 'e6a', type: 'chapter',
    kicker: 'Etapa 6 — Rota por escritura', title: 'Como funciona no cartório', numbered: true,
    sections: [
      { h: 'Confira se o caso atende aos requisitos', p: 'Com orientação jurídica, apresente a situação da família. O cartório informa os documentos para lavrar a escritura de inventário e partilha.' },
      { h: 'Prepare a divisão', p: 'Organize a lista de bens e dívidas, os valores e a proposta de divisão. Providencie a etapa do imposto e a documentação exigida.' },
      { h: 'Assine e guarde a escritura', p: 'Cumpridos os requisitos, os interessados ou seus representantes assinam. Use a escritura para pedir os registros e transferências.' },
    ],
    help: 'Preparar a proposta de divisão e acompanhar a documentação e a assinatura da escritura.',
  },

  {
    id: 'e6b', type: 'chapter',
    kicker: 'Etapa 6 — Rota pelo processo', title: 'Como funciona na Justiça', numbered: true,
    sections: [
      { h: 'Faça o pedido de abertura', p: 'Um herdeiro pode pedir a abertura mesmo quando outro discorda. A Justiça nomeia o inventariante, que fica responsável por representar o espólio e prestar informações.' },
      { h: 'Apresente a situação ao juiz', p: 'O processo reúne nomes, bens, dívidas e documentos. Os interessados são chamados, e as questões que impedem a divisão são analisadas.' },
      { h: 'Formalize a partilha', p: 'Cumpridas as etapas do processo, o documento judicial permite pedir os registros e transferências.' },
    ],
    help: 'Preparar o pedido, acompanhar o processo e avaliar como encaminhar os desacordos.',
  },

  {
    id: 'e7', type: 'chapter',
    kicker: 'Etapa 7 — Imposto e despesas', title: 'Que despesas devo prever?', numbered: false,
    sections: [
      { h: 'Imposto sobre a herança', p: 'Procure pela sigla **ITCMD**. No DF, ela aparece como **ITCD**. A declaração, o cálculo, as isenções e os prazos dependem das regras aplicáveis aos bens.' },
      { h: 'Outros custos', p: 'Podem entrar certidões, honorários, despesas de cartório ou do processo judicial e registros para transferir os bens.' },
      { h: 'O que levar para estimar', p: 'Tenha a data do óbito, a localização dos imóveis, a lista de bens e seus valores aproximados. Avise se algum bem está financiado.' },
    ],
    help: 'Organizar os dados para estimar despesas e orientar sobre as etapas do imposto.',
  },

  {
    id: 'e8', type: 'chapter',
    kicker: 'Etapa 8 — Registros', title: 'Da partilha à transferência', numbered: true,
    sections: [
      { h: 'Defina o que cabe a cada pessoa', p: 'Com os bens, dívidas e herdeiros identificados, é preparada a partilha. Na via judicial, ela passa pelo juiz. Em cartório, é formalizada por escritura.' },
      { h: 'Pegue o documento final', p: 'Guarde a escritura ou o documento judicial de partilha. Ele serve para comprovar a quem cada bem passou a pertencer.' },
      { h: 'Faça os registros', p: 'Leve o documento ao registro de imóveis para a casa, ao Detran para o carro e ao banco para os valores, conforme as exigências de cada instituição.' },
    ],
    help: 'Orientar o que apresentar para registrar ou transferir os bens após o inventário.',
  },

  {
    id: 'erros', type: 'mistakes', novo: true,
    kicker: 'Evite atrasos', title: 'Quatro erros que atrasam o inventário',
    items: [
      { t: 'Esperar para começar', p: 'O prazo geral é de **dois meses** a partir do falecimento. Se já passou, ainda é possível abrir.' },
      { t: 'Esquecer alguém da família', p: 'Companheiro sem escritura, herdeiro menor, filho que já faleceu e deixou filhos: informe todos.' },
      { t: 'Listar só os bens mais óbvios', p: 'Inclua também contas, investimentos, empresas, créditos a receber e bens sem registro.' },
      { t: 'Vender ou transferir sem orientação', p: 'Antes de vender, alugar ou transferir um bem no nome de quem faleceu, converse com um advogado.' },
    ],
    help: 'Revisar a situação da família e apontar o que precisa de atenção antes de dar o próximo passo.',
  },

  {
    id: 'q1', type: 'chapter',
    kicker: 'Dúvida do Reels — União estável', title: 'Nunca casei no papel. E agora?', numbered: false,
    sections: [
      { h: 'Comece pela união estável', p: 'Plano de saúde, declaração de Imposto de Renda e comprovantes de endereço podem ajudar a demonstrar a vida em família.' },
      { h: 'Separe meação de herança', p: 'Sem contrato escrito escolhendo outro regime, em regra vale a comunhão parcial. A metade que já pertence ao companheiro nos bens comuns é a **meação**. A herança é apurada à parte.' },
      { h: 'O que muda a resposta?', p: 'Importa saber quais bens foram comprados durante a união, quais já eram particulares e quem são os outros herdeiros.' },
    ],
    help: 'Analisar os documentos da convivência e identificar o que pode entrar na meação e na herança.',
  },

  {
    id: 'q2', type: 'chapter',
    kicker: 'Dúvida do Reels — Herdeiro menor', title: 'É possível fazer com menor?', numbered: false,
    sections: [
      { h: 'Em alguns casos, sim', p: 'O cartório é possível se houver acordo, o menor receber uma fração de cada bem e o Ministério Público se manifestar a favor.' },
      { h: 'Imagine uma casa e um carro', p: 'Se couber ao menor 25%, por exemplo, ele recebe 25% de cada bem. Nesse procedimento, a regra protege a parte dele contra atos de disposição.', visual: 'fracao' },
      { h: 'E se houver contestação?', p: 'Se o Ministério Público ou um terceiro interessado contestar, o caso segue para análise da Justiça.' },
    ],
    help: 'Conferir a representação do menor e se a divisão proposta atende às regras do cartório.',
  },

  {
    id: 'q3', type: 'chapter',
    kicker: 'Dúvida do Reels — Desacordo', title: 'Meu irmão trava o inventário', numbered: false,
    sections: [
      { h: 'Você pode começar', p: 'Um herdeiro pode pedir a abertura do inventário na Justiça mesmo se outro se recusar a participar. Os demais interessados serão chamados ao processo.' },
      { h: 'Ele mora no imóvel da família?', p: 'Anote desde quando ele mora lá, quem paga IPTU ou condomínio e se houve algum acordo. Essa situação merece análise própria.' },
      { h: 'O que separar', p: 'Certidão de óbito, documentos que mostrem seu parentesco e matrícula do imóvel, se estiver disponível.' },
    ],
    help: 'Avaliar como iniciar o inventário e como tratar a discussão sobre o uso do imóvel.',
  },

  {
    id: 'q4', type: 'chapter',
    kicker: 'Dúvida do Reels — Dívidas', title: 'Vou herdar dívidas?', numbered: false,
    sections: [
      { h: 'De onde sai o pagamento?', p: 'O patrimônio deixado responde pelas dívidas. A responsabilidade do herdeiro fica limitada ao valor que ele recebeu de herança.' },
      { h: 'Na prática', p: 'Seu pai deixou **R$ 100 mil em bens** e **R$ 150 mil em dívidas**. Se esse for todo o patrimônio disponível, até R$ 100 mil vão para os credores e os R$ 50 mil restantes ficam sem pagamento.', visual: 'dividas' },
      { h: 'Você assinou algum contrato?', p: 'Se também assinou como avalista ou devedor, pode ter assumido uma obrigação própria. Confira o contrato.' },
    ],
    help: 'Revisar contratos e garantias para identificar quais dívidas podem afetar o inventário.',
  },

  {
    id: 'glossario', type: 'glossary', novo: true,
    kicker: 'As palavras que você vai ouvir', title: 'Glossário',
    terms: [
      { t: 'Espólio', d: 'O conjunto de bens, direitos e dívidas deixados por quem faleceu, até a partilha.' },
      { t: 'Inventariante', d: 'Quem fica responsável por representar o espólio e prestar informações durante o inventário.' },
      { t: 'Partilha', d: 'A divisão do que sobrar entre os herdeiros.' },
      { t: 'Meação', d: 'A metade dos bens comuns que já pertence ao companheiro. A herança é apurada à parte.' },
      { t: 'ITCMD / ITCD', d: 'O imposto sobre a herança. No DF, aparece como ITCD.' },
      { t: 'Escritura de inventário', d: 'O documento feito em cartório quando o inventário segue pela via extrajudicial.' },
      { t: 'Matrícula do imóvel', d: 'O documento do registro de imóveis que mostra a situação e o dono do imóvel.' },
      { t: 'CNJ', d: 'Conselho Nacional de Justiça, que define as regras do inventário em cartório.' },
    ],
  },

  {
    id: 'checklist', type: 'checklist',
    kicker: 'Antes de pedir orientação', title: 'Checklist para salvar',
    groups: [
      { h: 'Documentos pessoais', items: ['Certidão de óbito', 'RG, CPF e certidões de parentesco', 'Documentos de união estável ou testamento, se houver'] },
      { h: 'Bens e dívidas', items: ['Matrículas, documentos de veículos e contratos', 'Lista de contas, investimentos e participações em empresas', 'Saldos, boletos e garantias, se houver'] },
      { h: 'Resumo do caso', items: ['Data do óbito e nomes dos possíveis herdeiros', 'O que está pendente: acordo, documentos, imposto ou transferência'] },
    ],
    help: 'Indicar por onde começar com o material que você já conseguiu reunir.',
  },

  {
    id: 'fim', type: 'closing',
    kicker: 'Próximo passo', title: 'Converse com o Lima Ferreira',
    sections: [
      { h: 'Conte em que ponto você está', p: 'Diga se o inventário já foi aberto, quais bens você conhece e o que está travando a família. Você pode começar com um resumo.' },
      { h: 'Como funciona a orientação', p: 'O escritório pode avaliar a possibilidade de seguir em cartório ou na Justiça, indicar a documentação e orientar a partilha e os registros.' },
    ],
    help: 'Envie uma mensagem pelo WhatsApp do escritório para falar sobre o seu caso.',
    refs: [
      ['CPC e inventário', 'https://www.tjdft.jus.br/consultas/jurisprudencia/jurisprudencia-em-temas/novo-codigo-de-processo-civil/inventario'],
      ['Regras do CNJ', 'https://atos.cnj.jus.br/atos/detalhar/5705'],
      ['STF e união estável', 'https://portal.stf.jus.br/jurisprudenciaRepercussao/tema.asp?num=809'],
      ['Código Civil', 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm'],
    ],
    aviso: 'Material informativo. A orientação depende do caso.',
  },
];

/** Grupos do sumário (mesma ordem do documento, com as páginas novas). */
const tocGroups = [
  { t: 'Entenda o inventário', d: 'O que ele resolve e quando começar', ids: ['intro'] },
  { t: 'Visão geral do caminho', d: 'Os sete passos, da certidão ao registro', ids: ['mapa'] },
  { t: 'Primeiros passos', d: 'Pasta inicial e informações da família', ids: ['e1'] },
  { t: 'Quem participa', d: 'Herdeiros e documentos pessoais', ids: ['e2'] },
  { t: 'Bens e dívidas', d: 'O que procurar e onde conferir', ids: ['e3', 'e4'] },
  { t: 'Cartório ou Justiça', d: 'Como escolher e o que acontece em cada via', ids: ['e5', 'e6a', 'e6b'] },
  { t: 'Imposto e transferência', d: 'Custos, partilha e registros', ids: ['e7', 'e8'] },
  { t: 'Erros que atrasam', d: 'O que evitar desde o início', ids: ['erros'] },
  { t: 'As quatro perguntas do Reels', d: 'União estável, menor, desacordo e dívidas', ids: ['q1', 'q2', 'q3', 'q4'] },
  { t: 'Glossário', d: 'As palavras que você vai ouvir', ids: ['glossario'] },
  { t: 'Checklist para salvar', d: 'Documentos e contato do escritório', ids: ['checklist', 'fim'] },
];

module.exports = { meta, pages, tocGroups };

// Arquivo de palavras. Letras com acento valem pela letra sem acento;
// números, hífens e apóstrofos aparecem desde o começo.
window.ARQUIVO = {
  personagens: {
    nome: "Personagens",
    itens: [
      { p: "LUKE SKYWALKER", d: "Filho de Anakin, criado em Tatooine", n: "medium" },
      { p: "DARTH VADER", d: "O nome que Anakin Skywalker passa a usar", n: "medium" },
      { p: "PRINCESA LEIA", d: "Líder rebelde criada em Alderaan", n: "medium" },
      { p: "HAN SOLO", d: "Contrabandista, capitão da Millennium Falcon", n: "easy" },
      { p: "YODA", d: "Mestre Jedi exilado em Dagobah", n: "easy" },
      { p: "OBI-WAN KENOBI", d: "Mestre de Anakin e, anos depois, de Luke", n: "medium" },
      { p: "IMPERADOR PALPATINE", d: "Senador de Naboo que chega ao trono", n: "hard" },
      { p: "BOBA FETT", d: "Caçador de recompensas de armadura mandaloriana", n: "medium" },
      { p: "CHEWBACCA", d: "Copiloto wookiee de Han", n: "easy" },
      { p: "C-3PO", d: "Droide de protocolo dourado", n: "easy" },
      { p: "R2-D2", d: "Droide astromecânico azul e branco", n: "easy" },
      { p: "PADMÉ AMIDALA", d: "Rainha e depois senadora de Naboo", n: "hard" },
      { p: "QUI-GON JINN", d: "Mestre Jedi de Obi-Wan", n: "hard" },
      { p: "DARTH MAUL", d: "Sith zabrak de sabre com lâmina dupla", n: "medium" },
      { p: "GREEDO", d: "Caçador rodiano da cantina de Mos Eisley", n: "hard" },
      { p: "MACE WINDU", d: "Mestre Jedi de sabre roxo", n: "medium" },
      { p: "CONDE DOOKU", d: "Ex-Jedi que lidera os Separatistas", n: "hard" },
      { p: "GENERAL GRIEVOUS", d: "Ciborgue que coleciona sabres de luz", n: "hard" },
      { p: "KI-ADI-MUNDI", d: "Mestre cereano do Conselho Jedi", n: "hard" },
      { p: "JAR JAR BINKS", d: "Gungan desastrado de Naboo", n: "easy" },
      { p: "FINN", d: "Stormtrooper que deserta da Primeira Ordem", n: "easy" },
      { p: "REY", d: "Catadora de sucata em Jakku", n: "easy" },
      { p: "KYLO REN", d: "Líder dos Cavaleiros de Ren", n: "medium" },
      { p: "POE DAMERON", d: "Piloto da Resistência", n: "medium" },
      { p: "BB-8", d: "Droide esférico de Poe Dameron", n: "easy" },
      { p: "LANDO CALRISSIAN", d: "Administrador da Cidade das Nuvens", n: "hard" },
      { p: "AHSOKA TANO", d: "Padawan de Anakin nas Guerras Clônicas", n: "medium" },
      { p: "GROGU", d: "Criança da mesma espécie de Yoda", n: "easy" },
      { p: "DIN DJARIN", d: "O mandaloriano que protege Grogu", n: "medium" }
    ]
  },
  planetas: {
    nome: "Planetas",
    itens: [
      { p: "TATOOINE", d: "Deserto com dois sóis", n: "easy" },
      { p: "HOTH", d: "Planeta gelado da Base Echo", n: "easy" },
      { p: "ENDOR", d: "Lua florestal dos ewoks", n: "easy" },
      { p: "DAGOBAH", d: "Pântano onde Yoda se esconde", n: "hard" },
      { p: "BESPIN", d: "Gigante gasoso da Cidade das Nuvens", n: "medium" },
      { p: "CORUSCANT", d: "Capital coberta por uma só cidade", n: "hard" },
      { p: "NABOO", d: "Planeta natal de Padmé", n: "easy" },
      { p: "MUSTAFAR", d: "Planeta vulcânico do duelo de Anakin e Obi-Wan", n: "hard" },
      { p: "KASHYYYK", d: "Planeta florestal dos wookiees", n: "hard" },
      { p: "ALDERAAN", d: "Destruído pela Estrela da Morte", n: "medium" },
      { p: "JAKKU", d: "Deserto onde Rey cresceu", n: "medium" },
      { p: "EXEGOL", d: "Mundo oculto dos Sith", n: "hard" },
      { p: "SCARIF", d: "Planeta tropical do arquivo imperial", n: "hard" },
      { p: "KESSEL", d: "Planeta das minas de especiaria", n: "hard" },
      { p: "CRAIT", d: "Planeta de sal com chão vermelho", n: "hard" },
      { p: "KAMINO", d: "Planeta oceânico onde os clones são criados", n: "medium" }
    ]
  },
  naves: {
    nome: "Naves",
    itens: [
      { p: "MILLENNIUM FALCON", d: "Cargueiro de Han Solo", n: "hard" },
      { p: "X-WING", d: "Caça estelar rebelde", n: "easy" },
      { p: "TIE FIGHTER", d: "Caça imperial de asas hexagonais", n: "easy" },
      { p: "STAR DESTROYER", d: "Nave de guerra imperial em forma de cunha", n: "medium" },
      { p: "ESTRELA DA MORTE", d: "Estação de batalha do tamanho de uma lua", n: "medium" },
      { p: "AT-AT", d: "Andador imperial de quatro pernas", n: "easy" },
      { p: "AT-ST", d: "Andador imperial de duas pernas", n: "medium" },
      { p: "TIE BOMBER", d: "Bombardeiro imperial", n: "hard" },
      { p: "SLAVE I", d: "Nave de Boba Fett", n: "hard" },
      { p: "TANTIVE IV", d: "Corveta de Leia no Episódio IV", n: "hard" },
      { p: "TIE INTERCEPTOR", d: "Caça imperial de asas pontudas", n: "hard" },
      { p: "B-WING", d: "Bombardeiro rebelde de asa vertical", n: "hard" },
      { p: "A-WING", d: "O caça rebelde mais rápido", n: "medium" },
      { p: "Y-WING", d: "Bombardeiro antigo da Aliança Rebelde", n: "medium" },
      { p: "SNOWSPEEDER", d: "Speeder adaptado ao frio de Hoth", n: "medium" }
    ]
  },
  conceitos: {
    nome: "Conceitos",
    itens: [
      { p: "A FORÇA", d: "Energia que une todos os seres vivos", n: "easy" },
      { p: "JEDI", d: "Guardiões da paz na República", n: "easy" },
      { p: "SITH", d: "Seguidores do lado sombrio", n: "easy" },
      { p: "SABRE DE LUZ", d: "Arma de lâmina de energia", n: "medium" },
      { p: "CRISTAL KYBER", d: "Pedra que dá energia ao sabre de luz", n: "hard" },
      { p: "HIPERESPAÇO", d: "Atalho para viajar mais rápido que a luz", n: "hard" },
      { p: "CLONES", d: "Soldados criados em Kamino para a República", n: "medium" },
      { p: "STORMTROOPER", d: "Soldado de armadura branca do Império", n: "easy" },
      { p: "ALIANÇA REBELDE", d: "Quem luta para derrubar o Império", n: "medium" },
      { p: "IMPÉRIO GALÁCTICO", d: "O governo de Palpatine", n: "medium" },
      { p: "RESISTÊNCIA", d: "Força de Leia contra a Primeira Ordem", n: "medium" },
      { p: "PRIMEIRA ORDEM", d: "Herdeira do Império", n: "medium" },
      { p: "CONSELHO JEDI", d: "Os doze mestres que guiam a Ordem", n: "hard" },
      { p: "ORDEM 66", d: "A ordem que vira os clones contra os Jedi", n: "hard" },
      { p: "TRUQUE MENTAL", d: "Poder Jedi de dobrar mentes fracas", n: "medium" }
    ]
  },
  especies: {
    nome: "Espécies",
    itens: [
      { p: "WOOKIEE", d: "Gigantes peludos de Kashyyyk", n: "medium" },
      { p: "EWOK", d: "Pequenos e peludos, vivem em Endor", n: "easy" },
      { p: "TWI'LEK", d: "Têm dois tentáculos na cabeça", n: "medium" },
      { p: "JAWA", d: "Catadores encapuzados de Tatooine", n: "easy" },
      { p: "HUTT", d: "Espécie enorme de Jabba", n: "easy" },
      { p: "RODIANO", d: "Pele verde e olhos grandes, como Greedo", n: "hard" },
      { p: "TRANDOSHANO", d: "Caçadores reptilianos", n: "hard" },
      { p: "MON CALAMARI", d: "Espécie aquática do almirante Ackbar", n: "hard" },
      { p: "GUNGAN", d: "Anfíbios de Naboo", n: "medium" },
      { p: "ZABRAK", d: "Espécie com chifres, como Darth Maul", n: "hard" }
    ]
  },
  filmes: {
    nome: "Filmes",
    itens: [
      { p: "UMA NOVA ESPERANÇA", d: "Episódio IV, 1977", n: "medium" },
      { p: "O IMPÉRIO CONTRA-ATACA", d: "Episódio V, 1980", n: "hard" },
      { p: "O RETORNO DE JEDI", d: "Episódio VI, 1983", n: "hard" },
      { p: "A AMEAÇA FANTASMA", d: "Episódio I, 1999", n: "hard" },
      { p: "ATAQUE DOS CLONES", d: "Episódio II, 2002", n: "hard" },
      { p: "A VINGANÇA DOS SITH", d: "Episódio III, 2005", n: "hard" },
      { p: "O DESPERTAR DA FORÇA", d: "Episódio VII, 2015", n: "medium" },
      { p: "OS ÚLTIMOS JEDI", d: "Episódio VIII, 2017", n: "medium" },
      { p: "A ASCENSÃO SKYWALKER", d: "Episódio IX, 2019", n: "hard" },
      { p: "ROGUE ONE", d: "2016, o roubo dos planos da Estrela da Morte", n: "easy" },
      { p: "SOLO", d: "2018, a juventude do contrabandista", n: "easy" }
    ]
  }
};

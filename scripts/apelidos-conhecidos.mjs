/**
 * Apelidos que também contam como acerto, além do nome do jogo.
 *
 * O palpite aceita o nome canônico, os nomes guardados em `apelidos` e os
 * pedaços deles (`formasDerivadas`). Ficava de fora o apelido que não é pedaço
 * de nome nenhum: quem digitava "Dibu Martínez" no dia do Emiliano Martínez
 * errava (pedido do cliente, novembro de 2026).
 *
 * A lista é curada, não automática. Os "também conhecido como" do Wikidata
 * foram a fonte principal, mas trazem vandalismo e nome de registro de cinco
 * palavras, que só criariam pedaços ambíguos ("santos", "silva"). Entra o
 * apelido pelo qual o jogador é chamado na imprensa e na arquibancada. O nome
 * que o Transfermarkt dá ao jogador ("Mané Garrincha", "Pep Guardiola") entra
 * sozinho, em `atualizar-dicas.mjs`, e não precisa estar aqui.
 *
 * Um apelido que é pedaço do nome de outro jogador faz o jogo pedir desempate
 * nos dois dias — o `validar-dados` avisa. Por isso alguns jogadores ganham o
 * próprio apelido curto aqui: o "Mané" do Sadio Mané continua valendo direto
 * no dia dele, mesmo com o Mané Garrincha na biblioteca.
 *
 * `npm run dicas` junta esta lista aos apelidos de cada jogador; o
 * `validar-dados` confere que ninguém ficou sem os seus.
 */
export const APELIDOS_CONHECIDOS = {
  // Brasil
  'pele': ['Rei Pelé', 'O Rei'],
  'ronaldo-fenomeno': ['R9'],
  'neymar': ['Neymar Jr', 'Neymar Júnior', 'Ney'],
  'vinicius-junior': ['Vini Jr', 'Vinícius Jr', 'Vini Júnior'],
  'zico': ['Galinho de Quintino', 'Galinho'],
  'garrincha': ['Mané Garrincha'],
  'romario': ['Baixinho'],
  'edmundo': ['Animal'],
  'socrates': ['Doutor Sócrates', 'Doutor'],
  'renato-gaucho': ['Renato Portaluppi'],
  'gabigol': ['Gabriel Barbosa'],
  'luis-fabiano': ['Fabuloso'],
  'hernanes': ['Profeta'],
  'marcelinho-carioca': ['Pé de Anjo'],
  'kerlon': ['Foquinha'],
  'donizete': ['Pantera'],
  'washington': ['Coração Valente'],
  'richarlison': ['Pombo'],
  'rodrygo': ['Rodrygo Goes'],
  'estevao': ['Messinho'],

  // Argentina
  'messi': ['Leo Messi', 'La Pulga'],
  'emiliano-martinez': ['Dibu Martínez', 'Dibu', 'Emi Martínez'],
  'sergio-aguero': ['Kun Agüero', 'Kun'],
  'angel-di-maria': ['Fideo', 'Fideo Di María'],
  'gonzalo-higuain': ['Pipita', 'Pipita Higuaín'],
  'gabriel-batistuta': ['Batigol'],
  'javier-zanetti': ['Pupi', 'Pupi Zanetti'],
  'diego-simeone': ['Cholo', 'Cholo Simeone'],
  'juan-sebastian-veron': ['Brujita', 'Brujita Verón'],
  'esteban-cambiasso': ['Cuchu', 'Cuchu Cambiasso'],
  'ezequiel-lavezzi': ['Pocho', 'Pocho Lavezzi'],
  'carlos-tevez': ['Carlitos Tévez', 'Apache'],
  'juan-pablo-sorin': ['Juampi', 'Juampi Sorín'],
  'paulo-dybala': ['La Joya'],
  'lautaro-martinez': ['El Toro'],
  'julian-alvarez': ['La Araña'],
  'sergio-romero': ['Chiquito Romero'],

  // Uruguai, Chile, Colômbia, México
  'luis-suarez': ['Pistolero', 'El Pistolero'],
  'edinson-cavani': ['El Matador'],
  'sebastian-abreu': ['Loco Abreu', 'El Loco'],
  'federico-valverde': ['Fede Valverde', 'Pajarito'],
  'giorgian-de-arrascaeta': ['Arrasca'],
  'nicolas-de-la-cruz': ['Nico de la Cruz'],
  'jorge-valdivia': ['Mago Valdivia', 'El Mago'],
  'alexis-sanchez': ['Niño Maravilla'],
  'radamel-falcao-garcia': ['El Tigre'],
  'carlos-valderrama': ['Pibe Valderrama', 'El Pibe'],
  'guillermo-ochoa': ['Memo Ochoa', 'Memo'],

  // Europa
  'cristiano-ronaldo': ['CR7'],
  'zlatan-ibrahimovic': ['Ibra'],
  'robert-lewandowski': ['Lewa', 'Lewy'],
  'zinedine-zidane': ['Zizou'],
  'xavi': ['Xavi Hernández'],
  'fernando-torres': ['El Niño', 'Niño Torres'],
  'pedro': ['Pedrito'],
  'gianluigi-buffon': ['Gigi Buffon'],
  'gianluigi-donnarumma': ['Gigio', 'Gigio Donnarumma'],
  'gennaro-gattuso': ['Rino Gattuso', 'Ringhio'],
  'alessandro-del-piero': ['Alex Del Piero', 'Pinturicchio'],
  'filippo-inzaghi': ['Pippo Inzaghi', 'Pippo'],
  'christian-vieri': ['Bobo Vieri'],
  'mario-balotelli': ['Super Mario'],
  'dejan-petkovic': ['Pet'],
  'khvicha-kvaratskhelia': ['Kvara', 'Kvaradona'],
  'kenny-dalglish': ['King Kenny'],
  'andrew-robertson': ['Andy Robertson'],
  'georginio-wijnaldum': ['Gini Wijnaldum'],

  // África e Ásia
  'mohamed-salah': ['Mo Salah'],
  'pierre-emerick-aubameyang': ['Auba'],
  'takefusa-kubo': ['Take Kubo'],

  /**
   * O nome curto de quem divide um pedaço com um apelido acima. Sem isto, o
   * "Mané" do Mané Garrincha, a "Araña" do Julián Álvarez e o "Nacho
   * Fernández" do Transfermarkt fariam o jogo pedir desempate a quem digita
   * "Mané", "Arana" ou "Fernández" no dia destes três.
   */
  'sadio-mane': ['Mané'],
  'guilherme-arana': ['Arana'],
  'enzo-fernandez': ['Fernández'],
}

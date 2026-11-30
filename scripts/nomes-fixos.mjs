/**
 * Nome decidido à mão, que `npm run dicas` não troca pelo nome da camisa.
 *
 * O Transfermarkt chama o Ronaldo de "Ronaldo", e a biblioteca também tem o
 * Cristiano Ronaldo: "Era ele: RONALDO" não diria qual dos dois. O nome pelo
 * qual o torcedor brasileiro os separa é Ronaldo Fenômeno. O nome da camisa
 * continua valendo como palpite.
 */
export const NOME_FIXO = {
  'ronaldo-fenomeno': 'Ronaldo Fenômeno',
  // a camisa diz "Emerson", e a biblioteca já tem o Emerson do Grêmio e da Roma
  'emerson-sheik': 'Emerson Sheik',
  // a camisa diz "Carlos Alberto"; o capitão de 1970 é chamado pelo nome inteiro
  'carlos-alberto-torres': 'Carlos Alberto Torres',
  // o Transfermarkt inverte o nome coreano; aqui se diz com o sobrenome antes
  'park-ji-sung': 'Park Ji-sung',
  'son-heung-min': 'Son Heung-min',
  // a camisa vem sem o acento
  denilson: 'Denílson',
  // a camisa diz "Gabriel", e a biblioteca já tem o Gabriel goleiro; aqui ele é o Gabriel
  // Magalhães, e "Gabriel" sozinho fica fora dos palpites dele para não acertar pelo outro
  'gabriel-magalhaes': 'Gabriel Magalhães',
  // o boliviano do Cruzeiro: o Transfermarkt dá o sobrenome de registro, Martins, e o
  // torcedor brasileiro o conhece por Marcelo Moreno; os dois valem como palpite
  'marcelo-martins': 'Marcelo Moreno',
}

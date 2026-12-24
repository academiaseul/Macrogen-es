/* Macrogen GeneWord · textos de la interfaz (es, en, pt, ko) y enlaces a servicios y recursos.
   En coreano se adivina el término en inglés; la interfaz y las fichas están en coreano. */

export const T = {
  es: {
    crumb1: 'Recursos', eyebrow: 'Juego científico · gratis, sin registro', heroA: 'GeneWord:', heroB: 'descifra el lenguaje de la vida.',
    lead: 'Adivina la palabra científica de cinco letras en seis intentos. Un reto nuevo cada día y práctica sin límite, con la definición de cada término al terminar.',
    beta: 'Beta', daily: 'Reto diario', practice: 'Práctica', help: 'Cómo jugar', stats: 'Estadísticas', settings: 'Ajustes',
    challenge: 'Reto n.º {n}', practiceTag: 'Práctica', cat: 'Categoría', diff: 'Dificultad', d1: 'Fácil', d2: 'Media', d3: 'Difícil', anyCat: 'Todas las categorías', anyDiff: 'Cualquier dificultad',
    hintBtn: 'Ver pista', hintLabel: 'Pista', board: 'Tablero', row: 'Intento {n}', empty: 'vacío', keyboard: 'Teclado', enter: 'Enviar', del: 'Borrar',
    correct: 'correcta', present: 'en otra posición', absent: 'no está',
    eShort: 'Faltan letras', eUnknown: 'No está en el diccionario', loading: 'Cargando…', loadErr: 'No se pudo cargar el juego. Recarga la página.',
    rowSaid: 'Intento {n} de 6: {r}', won: ['¡Brillante!', '¡Excelente!', '¡Muy bien!', '¡Bien hecho!', '¡Conseguido!', '¡Por poco!'], lost: 'Esta vez no', wonSub: 'Lo resolviste en {n} de 6', lostSub: 'La palabra era:',
    context: 'En contexto', related: 'Concepto relacionado', explore: 'Sigue explorando', resource: 'Para saber más', service: 'Servicio relacionado',
    share: 'Compartir resultado', copied: 'Resultado copiado', copyFail: 'No se pudo copiar', again: 'Jugar otra', toPractice: 'Seguir en práctica', next: 'Próximo reto en', hintUsed: 'con pista',
    tagline: 'Descifra el lenguaje de la vida.', shareTitle: 'Macrogen GeneWord',
    sPlayed: 'Jugadas', sWin: '% ganadas', sStreak: 'Racha actual', sBest: 'Mejor racha', sAvg: 'Media de intentos', sHints: 'Pistas usadas', sDist: 'Distribución de intentos', sCats: 'Categorías exploradas', sNone: 'Aún no has jugado.', reset: 'Borrar estadísticas', resetSure: 'Pulsa otra vez para borrar', resetDone: 'Estadísticas borradas', sNote: 'Se guardan solo en este navegador. La racha cuenta el reto diario.',
    hc: 'Alto contraste', hcHelp: 'Cambia verde y amarillo por naranja y azul.', close: 'Cerrar',
    h1: 'Escribe una palabra de cinco letras y pulsa Enviar. Tienes seis intentos.', h2: 'Después de cada intento, cada letra indica lo cerca que estás:',
    hx1: 'Verde: la letra está en la palabra y en la posición correcta.', hx2: 'Amarillo: la letra está en la palabra, pero en otra posición.', hx3: 'Gris: la letra no está en la palabra.', colT: 'Qué significan los colores',
    h3: 'Las tildes no cuentan: CODÓN se escribe CODON. La Ñ es una letra propia.', h4: 'Se aceptan palabras comunes para probar letras; la respuesta siempre es un término científico.', h5: 'El reto diario cambia a medianoche, hora local. La práctica no tiene límite.',
    howT: 'Cómo se juega', faqT: 'Preguntas frecuentes',
    q1: '¿Qué es GeneWord?', a1: 'Un juego de palabras científico de Macrogen. Cada partida esconde un término de genética, biología molecular o laboratorio, y al terminar muestra su definición y su contexto.',
    q2: '¿Es gratis? ¿Hay que registrarse?', a2: 'Es gratis y no pide registro. Tus estadísticas se guardan solo en tu navegador y puedes borrarlas cuando quieras. Si entras en el ranking semanal, guardamos en nuestro servidor tu alias, tus puntos de la semana y un identificador aleatorio de este navegador durante un máximo de 120 días; puedes salir del ranking cuando quieras.',
    q3: '¿Cuándo cambia el reto diario?', a3: 'A medianoche, hora local. Todas las personas ven la misma palabra en la misma fecha y en el mismo idioma.',
    q4: '¿En qué idiomas se puede jugar?', a4: 'En español, inglés, portugués y coreano. Cada idioma tiene su propio vocabulario; en la versión coreana se adivina el término en inglés y la explicación está en coreano.',
    q5: '¿Quién revisa las palabras?', a5: 'El vocabulario está en fase beta: las definiciones son provisionales y están pendientes de la revisión del equipo científico. Si ves un error, escríbenos.',
    endT: '¿Trabajas con ADN o ARN?', endP: 'Macrogen secuencia y sintetiza para laboratorios de España, Portugal, Chile y Perú.', endA: 'Ver servicios', endB: 'Primer Designer',
    langBtn: 'Idioma del juego', langT: '¿En qué idioma quieres jugar?', langP: 'Cada idioma tiene sus propias palabras. Puedes cambiarlo cuando quieras.',
    rankT: 'Ranking de la semana', rankSub: 'Del {a} al {b}. Solo cuenta el reto diario.', rankEmpty: 'Aún no hay puntos esta semana. Juega el reto diario y estrena el ranking.', rankOff: 'El ranking no está disponible en este momento.', rankYou: 'tú', rankPts: 'puntos', rankGames: 'retos', rankName: 'Alias', rankPos: 'Puesto', rankHow: 'Puntos: 1 por terminar el reto diario y, si aciertas, de 6 (primer intento) a 1 (sexto) más. La pista resta 1 (mínimo 1 punto). Cuenta un reto por día. En caso de empate, va delante quien llegó antes a esos puntos.', rankPrev: 'Podio de la semana pasada', rankMe: 'Tu puesto: {r} · {p}', nameLabel: 'Entra en el ranking semanal', namePh: 'Tu alias', nameSave: 'Guardar mis puntos', nameNote: 'El alias se verá en el ranking público. Guardamos el alias, tus puntos de la semana y un identificador aleatorio de este navegador; sin correo ni registro.', nameBad: 'Usa de 2 a 20 caracteres, con alguna letra o número, sin enlaces ni correos.', sent: '+{n} esta semana ({t} en total)', sentDup: 'Hoy ya sumaste puntos: cuenta el primer reto del día. Llevas {t} esta semana.', sendErr: 'No se pudieron guardar los puntos. Inténtalo más tarde.', nameChange: 'Cambiar alias', rankSee: 'Ver ranking', playingAs: 'Juegas como {n}', sending: 'Guardando…', pt1: '{n} punto', ptN: '{n} puntos', retry: 'Reintentar', leave: 'Salir del ranking', leaveAsk: '¿Salir del ranking? Se borrarán tu alias y tus puntos.', left: 'Has salido del ranking. Tu alias y tus puntos se han borrado.', leaveErr: 'No se pudo completar. Inténtalo más tarde.'
  },
  en: {
    crumb1: 'Resources', eyebrow: 'Science game · free, no sign-up', heroA: 'GeneWord:', heroB: 'decode the language of life.',
    lead: 'Guess the five-letter science word in six tries. A new challenge every day and unlimited practice, with the definition of each term at the end.',
    beta: 'Beta', daily: 'Daily challenge', practice: 'Practice', help: 'How to play', stats: 'Statistics', settings: 'Settings',
    challenge: 'Challenge #{n}', practiceTag: 'Practice', cat: 'Category', diff: 'Difficulty', d1: 'Easy', d2: 'Medium', d3: 'Hard', anyCat: 'All categories', anyDiff: 'Any difficulty',
    hintBtn: 'Show hint', hintLabel: 'Hint', board: 'Board', row: 'Guess {n}', empty: 'empty', keyboard: 'Keyboard', enter: 'Enter', del: 'Delete',
    correct: 'correct', present: 'in another position', absent: 'not in the word',
    eShort: 'Not enough letters', eUnknown: 'Not in the word list', loading: 'Loading…', loadErr: 'The game could not be loaded. Please reload the page.',
    rowSaid: 'Guess {n} of 6: {r}', won: ['Brilliant!', 'Excellent!', 'Very good!', 'Well done!', 'Got it!', 'Close call!'], lost: 'Not this time', wonSub: 'Solved in {n} of 6', lostSub: 'The word was:',
    context: 'In context', related: 'Related concept', explore: 'Keep exploring', resource: 'Learn more', service: 'Related service',
    share: 'Share result', copied: 'Result copied', copyFail: 'Could not copy', again: 'Play another', toPractice: 'Continue in practice', next: 'Next challenge in', hintUsed: 'with hint',
    tagline: 'Decode the language of life.', shareTitle: 'Macrogen GeneWord',
    sPlayed: 'Played', sWin: 'Win %', sStreak: 'Current streak', sBest: 'Best streak', sAvg: 'Average guesses', sHints: 'Hints used', sDist: 'Guess distribution', sCats: 'Categories explored', sNone: 'You have not played yet.', reset: 'Reset statistics', resetSure: 'Press again to reset', resetDone: 'Statistics reset', sNote: 'Stored only in this browser. The streak counts the daily challenge.',
    hc: 'High contrast', hcHelp: 'Swaps green and yellow for orange and blue.', close: 'Close',
    h1: 'Type a five-letter word and press Enter. You have six tries.', h2: 'After each guess, every letter shows how close you are:',
    hx1: 'Green: the letter is in the word and in the correct position.', hx2: 'Yellow: the letter is in the word, but in the wrong position.', hx3: 'Grey: the letter is not in the word.', colT: 'What the colours mean',
    h3: 'Only the letters A to Z are used.', h4: 'Everyday words are accepted so you can test letters; the answer is always a scientific term.', h5: 'The daily challenge changes at midnight, local time. Practice is unlimited.',
    howT: 'How to play', faqT: 'Frequently asked questions',
    q1: 'What is GeneWord?', a1: 'A scientific word game from Macrogen. Each round hides a term from genetics, molecular biology or the lab, and shows its definition and context at the end.',
    q2: 'Is it free? Do I need an account?', a2: 'It is free and needs no account. Your statistics are stored only in your browser and you can reset them at any time. If you join the weekly ranking, we store your nickname, your points for the week and a random identifier for this browser on our server for up to 120 days; you can leave the ranking at any time.',
    q3: 'When does the daily challenge change?', a3: 'At midnight, local time. Everyone sees the same word on the same date in the same language.',
    q4: 'Which languages can I play in?', a4: 'Spanish, English, Portuguese and Korean. Each language has its own vocabulary; in the Korean version you guess the English term and the explanation is in Korean.',
    q5: 'Who reviews the words?', a5: 'The vocabulary is in beta: the definitions are provisional and awaiting review by the scientific team. If you spot an error, please write to us.',
    endT: 'Working with DNA or RNA?', endP: 'Macrogen sequences and synthesises for laboratories in Spain, Portugal, Chile and Peru.', endA: 'See services', endB: 'Primer Designer',
    langBtn: 'Game language', langT: 'Which language do you want to play in?', langP: 'Each language has its own words. You can change it at any time.',
    rankT: 'This week’s ranking', rankSub: '{a} to {b}. Only the daily challenge counts.', rankEmpty: 'No points yet this week. Play the daily challenge and open the ranking.', rankOff: 'The ranking is not available right now.', rankYou: 'you', rankPts: 'points', rankGames: 'challenges', rankName: 'Player', rankPos: 'Rank', rankHow: 'Points: 1 for finishing the daily challenge and, if you solve it, 6 more (first try) down to 1 (sixth). The hint costs 1 (minimum 1 point). One challenge per day counts. In a tie, whoever reached that score first goes ahead.', rankPrev: 'Last week’s podium', rankMe: 'Your rank: {r} · {p}', nameLabel: 'Join the weekly ranking', namePh: 'Your nickname', nameSave: 'Save my points', nameNote: 'Your nickname will be shown in the public ranking. We store the nickname, your points for the week and a random identifier for this browser; no email or account.', nameBad: 'Use 2 to 20 characters, including a letter or number, with no links or emails.', sent: '+{n} this week ({t} in total)', sentDup: 'You already scored today: the first challenge of the day counts. You have {t} this week.', sendErr: 'Your points could not be saved. Please try again later.', nameChange: 'Change nickname', rankSee: 'See ranking', playingAs: 'Playing as {n}', sending: 'Saving…', pt1: '{n} point', ptN: '{n} points', retry: 'Try again', leave: 'Leave the ranking', leaveAsk: 'Leave the ranking? Your nickname and points will be deleted.', left: 'You have left the ranking. Your nickname and points were deleted.', leaveErr: 'That did not work. Please try again later.'
  },
  pt: {
    crumb1: 'Recursos', eyebrow: 'Jogo científico · grátis, sem registo', heroA: 'GeneWord:', heroB: 'decifre a linguagem da vida.',
    lead: 'Adivinhe a palavra científica de cinco letras em seis tentativas. Um desafio novo todos os dias e treino sem limite, com a definição de cada termo no final.',
    beta: 'Beta', daily: 'Desafio diário', practice: 'Treino', help: 'Como jogar', stats: 'Estatísticas', settings: 'Definições',
    challenge: 'Desafio n.º {n}', practiceTag: 'Treino', cat: 'Categoria', diff: 'Dificuldade', d1: 'Fácil', d2: 'Média', d3: 'Difícil', anyCat: 'Todas as categorias', anyDiff: 'Qualquer dificuldade',
    hintBtn: 'Ver pista', hintLabel: 'Pista', board: 'Tabuleiro', row: 'Tentativa {n}', empty: 'vazia', keyboard: 'Teclado', enter: 'Enviar', del: 'Apagar',
    correct: 'correta', present: 'noutra posição', absent: 'não existe',
    eShort: 'Faltam letras', eUnknown: 'Não está no dicionário', loading: 'A carregar…', loadErr: 'Não foi possível carregar o jogo. Recarregue a página.',
    rowSaid: 'Tentativa {n} de 6: {r}', won: ['Brilhante!', 'Excelente!', 'Muito bem!', 'Bom trabalho!', 'Conseguiu!', 'Por pouco!'], lost: 'Desta vez não', wonSub: 'Resolvido em {n} de 6', lostSub: 'A palavra era:',
    context: 'Em contexto', related: 'Conceito relacionado', explore: 'Continue a explorar', resource: 'Para saber mais', service: 'Serviço relacionado',
    share: 'Partilhar resultado', copied: 'Resultado copiado', copyFail: 'Não foi possível copiar', again: 'Jogar outra', toPractice: 'Continuar no treino', next: 'Próximo desafio em', hintUsed: 'com pista',
    tagline: 'Decifre a linguagem da vida.', shareTitle: 'Macrogen GeneWord',
    sPlayed: 'Jogos', sWin: '% ganhos', sStreak: 'Sequência atual', sBest: 'Melhor sequência', sAvg: 'Média de tentativas', sHints: 'Pistas usadas', sDist: 'Distribuição de tentativas', sCats: 'Categorias exploradas', sNone: 'Ainda não jogou.', reset: 'Apagar estatísticas', resetSure: 'Prima outra vez para apagar', resetDone: 'Estatísticas apagadas', sNote: 'Guardadas apenas neste navegador. A sequência conta o desafio diário.',
    hc: 'Alto contraste', hcHelp: 'Troca verde e amarelo por laranja e azul.', close: 'Fechar',
    h1: 'Escreva uma palavra de cinco letras e prima Enviar. Tem seis tentativas.', h2: 'Depois de cada tentativa, cada letra indica o quão perto está:',
    hx1: 'Verde: a letra está na palavra e na posição correta.', hx2: 'Amarelo: a letra está na palavra, mas noutra posição.', hx3: 'Cinzento: a letra não está na palavra.', colT: 'O que significam as cores',
    h3: 'Os acentos e a cedilha não contam: CODÃO escreve-se CODAO.', h4: 'Aceitam-se palavras comuns para testar letras; a resposta é sempre um termo científico.', h5: 'O desafio diário muda à meia-noite, hora local. O treino não tem limite.',
    howT: 'Como se joga', faqT: 'Perguntas frequentes',
    q1: 'O que é o GeneWord?', a1: 'Um jogo de palavras científico da Macrogen. Cada jogo esconde um termo de genética, biologia molecular ou laboratório e, no final, mostra a sua definição e o seu contexto.',
    q2: 'É grátis? É preciso registo?', a2: 'É grátis e não pede registo. As suas estatísticas ficam guardadas apenas no seu navegador e pode apagá-las quando quiser. Se entrar no ranking semanal, guardamos no nosso servidor a sua alcunha, os pontos da semana e um identificador aleatório deste navegador durante um máximo de 120 dias; pode sair do ranking quando quiser.',
    q3: 'Quando muda o desafio diário?', a3: 'À meia-noite, hora local. Todas as pessoas veem a mesma palavra na mesma data e na mesma língua.',
    q4: 'Em que línguas se pode jogar?', a4: 'Em espanhol, inglês, português e coreano. Cada língua tem o seu próprio vocabulário; na versão coreana adivinha-se o termo em inglês e a explicação está em coreano.',
    q5: 'Quem revê as palavras?', a5: 'O vocabulário está em fase beta: as definições são provisórias e aguardam a revisão da equipa científica. Se encontrar um erro, escreva-nos.',
    endT: 'Trabalha com ADN ou ARN?', endP: 'A Macrogen sequencia e sintetiza para laboratórios de Espanha, Portugal, Chile e Peru.', endA: 'Ver serviços', endB: 'Primer Designer',
    langBtn: 'Língua do jogo', langT: 'Em que língua quer jogar?', langP: 'Cada língua tem as suas próprias palavras. Pode mudar quando quiser.',
    rankT: 'Ranking da semana', rankSub: 'De {a} a {b}. Só conta o desafio diário.', rankEmpty: 'Ainda não há pontos esta semana. Jogue o desafio diário e estreie o ranking.', rankOff: 'O ranking não está disponível neste momento.', rankYou: 'eu', rankPts: 'pontos', rankGames: 'desafios', rankName: 'Alcunha', rankPos: 'Lugar', rankHow: 'Pontos: 1 por terminar o desafio diário e, se acertar, mais 6 (primeira tentativa) a 1 (sexta). A pista custa 1 (mínimo 1 ponto). Conta um desafio por dia. Em caso de empate, fica à frente quem chegou primeiro a esses pontos.', rankPrev: 'Pódio da semana passada', rankMe: 'O seu lugar: {r} · {p}', nameLabel: 'Entre no ranking semanal', namePh: 'A sua alcunha', nameSave: 'Guardar os meus pontos', nameNote: 'A alcunha será mostrada no ranking público. Guardamos a alcunha, os pontos da semana e um identificador aleatório deste navegador; sem e-mail nem registo.', nameBad: 'Use 2 a 20 caracteres, com alguma letra ou número, sem ligações nem e-mails.', sent: '+{n} esta semana ({t} no total)', sentDup: 'Hoje já somou pontos: conta o primeiro desafio do dia. Tem {t} esta semana.', sendErr: 'Não foi possível guardar os pontos. Tente mais tarde.', nameChange: 'Mudar alcunha', rankSee: 'Ver ranking', playingAs: 'Joga como {n}', sending: 'A guardar…', pt1: '{n} ponto', ptN: '{n} pontos', retry: 'Tentar de novo', leave: 'Sair do ranking', leaveAsk: 'Sair do ranking? A sua alcunha e os seus pontos serão apagados.', left: 'Saiu do ranking. A sua alcunha e os seus pontos foram apagados.', leaveErr: 'Não foi possível concluir. Tente mais tarde.'
  },
  ko: {
    crumb1: '자료실', eyebrow: '과학 단어 게임 · 무료, 가입 불필요', heroA: 'GeneWord:', heroB: '생명의 언어를 해독하세요.',
    lead: '다섯 글자 영어 과학 용어를 여섯 번 안에 맞혀 보세요. 매일 새로운 문제와 무제한 연습, 게임이 끝나면 용어 설명을 한국어로 보여 드립니다.',
    beta: '베타', daily: '오늘의 문제', practice: '연습', help: '게임 방법', stats: '통계', settings: '설정',
    challenge: '{n}번째 문제', practiceTag: '연습', cat: '분야', diff: '난이도', d1: '쉬움', d2: '보통', d3: '어려움', anyCat: '모든 분야', anyDiff: '모든 난이도',
    hintBtn: '힌트 보기', hintLabel: '힌트', board: '게임판', row: '{n}번째 시도', empty: '비어 있음', keyboard: '키보드', enter: '입력', del: '지우기',
    correct: '정확한 위치', present: '다른 위치에 있음', absent: '없음',
    eShort: '글자가 부족합니다', eUnknown: '단어 목록에 없습니다', loading: '불러오는 중…', loadErr: '게임을 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.',
    rowSaid: '6번 중 {n}번째 시도: {r}', won: ['천재적이에요!', '훌륭해요!', '아주 좋아요!', '잘했어요!', '성공!', '아슬아슬했어요!'], lost: '아쉽네요', wonSub: '6번 중 {n}번 만에 성공', lostSub: '정답은:',
    context: '활용 예', related: '관련 개념', explore: '더 알아보기', resource: '읽을거리', service: '관련 서비스',
    share: '결과 공유', copied: '결과를 복사했습니다', copyFail: '복사하지 못했습니다', again: '한 판 더', toPractice: '연습 계속하기', next: '다음 문제까지', hintUsed: '힌트 사용',
    tagline: '생명의 언어를 해독하세요.', shareTitle: 'Macrogen GeneWord',
    sPlayed: '플레이', sWin: '승률 %', sStreak: '현재 연속', sBest: '최고 연속', sAvg: '평균 시도', sHints: '힌트 사용', sDist: '시도 횟수 분포', sCats: '도전한 분야', sNone: '아직 플레이 기록이 없습니다.', reset: '통계 지우기', resetSure: '지우려면 한 번 더 누르세요', resetDone: '통계를 지웠습니다', sNote: '이 브라우저에만 저장됩니다. 연속 기록은 오늘의 문제만 집계합니다.',
    hc: '고대비 모드', hcHelp: '초록과 노랑을 주황과 파랑으로 바꿉니다.', close: '닫기',
    h1: '다섯 글자 단어를 입력하고 입력 키를 누르세요. 기회는 여섯 번입니다.', h2: '시도할 때마다 글자 색으로 정답에 얼마나 가까운지 알려 드립니다:',
    hx1: '초록: 글자가 단어에 있고 위치도 맞습니다.', hx2: '노랑: 글자가 단어에 있지만 위치가 다릅니다.', hx3: '회색: 글자가 단어에 없습니다.', colT: '색의 의미',
    h3: '정답은 영어 과학 용어이며 A–Z 영문자만 사용합니다.', h4: '글자를 확인하기 위해 일반 영어 단어도 입력할 수 있지만, 정답은 항상 과학 용어입니다.', h5: '오늘의 문제는 현지 시간 자정에 바뀝니다. 연습은 횟수 제한이 없습니다.',
    howT: '게임 방법', faqT: '자주 묻는 질문',
    q1: 'GeneWord란 무엇인가요?', a1: 'Macrogen이 만든 과학 단어 게임입니다. 매 게임마다 유전학, 분자생물학, 실험실 용어가 하나씩 숨어 있으며, 끝나면 그 정의와 활용 예를 보여 드립니다.',
    q2: '무료인가요? 가입해야 하나요?', a2: '무료이며 가입할 필요가 없습니다. 통계는 사용 중인 브라우저에만 저장되며 언제든지 지울 수 있습니다. 주간 랭킹에 참여하면 닉네임, 이번 주 점수, 이 브라우저의 무작위 식별자를 서버에 최대 120일 동안 보관하며, 언제든지 랭킹에서 나갈 수 있습니다.',
    q3: '오늘의 문제는 언제 바뀌나요?', a3: '현지 시간 자정에 바뀝니다. 같은 날짜, 같은 언어라면 모두 같은 단어를 풉니다.',
    q4: '어떤 언어로 할 수 있나요?', a4: '스페인어, 영어, 포르투갈어, 한국어로 할 수 있습니다. 한국어 버전은 영어 과학 용어를 맞히고 설명은 한국어로 제공합니다.',
    q5: '단어는 누가 검토하나요?', a5: '어휘는 베타 단계입니다. 정의는 잠정적이며 과학팀의 검토를 기다리고 있습니다. 오류를 발견하시면 알려 주세요.',
    endT: 'DNA나 RNA를 다루시나요?', endP: 'Macrogen은 스페인, 포르투갈, 칠레, 페루의 연구실을 위해 시퀀싱과 합성 서비스를 제공합니다.', endA: '서비스 보기', endB: 'Primer Designer',
    langBtn: '게임 언어', langT: '어떤 언어로 플레이하시겠어요?', langP: '언어마다 단어가 다릅니다. 언제든지 바꿀 수 있습니다.',
    rankT: '이번 주 랭킹', rankSub: '{a} ~ {b}. 오늘의 문제만 집계합니다.', rankEmpty: '이번 주에는 아직 점수가 없습니다. 오늘의 문제를 풀고 첫 주인공이 되어 보세요.', rankOff: '지금은 랭킹을 불러올 수 없습니다.', rankYou: '나', rankPts: '점수', rankGames: '참여', rankName: '닉네임', rankPos: '순위', rankHow: '점수: 오늘의 문제를 끝내면 1점, 맞히면 6점(첫 시도)에서 1점(여섯 번째)까지 추가됩니다. 힌트를 쓰면 1점이 빠집니다(최소 1점). 하루에 한 문제만 집계합니다. 동점이면 먼저 그 점수에 도달한 사람이 앞섭니다.', rankPrev: '지난주 TOP 3', rankMe: '내 순위: {r}위 · {p}', nameLabel: '주간 랭킹에 참여하기', namePh: '닉네임', nameSave: '점수 저장', nameNote: '닉네임은 공개 랭킹에 표시됩니다. 닉네임, 이번 주 점수, 이 브라우저의 무작위 식별자만 저장하며 이메일이나 가입은 필요 없습니다.', nameBad: '글자나 숫자를 포함해 2~20자로, 링크나 이메일 없이 입력해 주세요.', sent: '이번 주 +{n} (합계 {t})', sentDup: '오늘은 이미 점수를 받았습니다. 하루의 첫 문제만 집계합니다. 이번 주 합계 {t}.', sendErr: '점수를 저장하지 못했습니다. 나중에 다시 시도해 주세요.', nameChange: '닉네임 변경', rankSee: '랭킹 보기', playingAs: '{n} 님으로 참여 중', sending: '저장 중…', pt1: '{n}점', ptN: '{n}점', retry: '다시 시도', leave: '랭킹에서 나가기', leaveAsk: '랭킹에서 나가시겠습니까? 닉네임과 점수가 삭제됩니다.', left: '랭킹에서 나갔습니다. 닉네임과 점수가 삭제되었습니다.', leaveErr: '처리하지 못했습니다. 나중에 다시 시도해 주세요.'
  }
};

export const CATS = {
  'genetics': ['Genética', 'Genetics', 'Genética', '유전학'], 'genomics': ['Genómica', 'Genomics', 'Genómica', '유전체학'], 'molecular-biology': ['Biología molecular', 'Molecular biology', 'Biologia molecular', '분자생물학'],
  'dna-rna': ['ADN y ARN', 'DNA and RNA', 'ADN e ARN', 'DNA와 RNA'], 'cell-biology': ['Biología celular', 'Cell biology', 'Biologia celular', '세포생물학'], 'microbiology': ['Microbiología', 'Microbiology', 'Microbiologia', '미생물학'],
  'biotechnology': ['Biotecnología', 'Biotechnology', 'Biotecnologia', '생명공학'], 'bioinformatics': ['Bioinformática', 'Bioinformatics', 'Bioinformática', '생물정보학'], 'proteomics': ['Proteómica', 'Proteomics', 'Proteómica', '단백질체학'],
  'sequencing': ['Secuenciación', 'Sequencing', 'Sequenciação', '시퀀싱'], 'lab-techniques': ['Técnicas de laboratorio', 'Lab techniques', 'Técnicas de laboratório', '실험 기법'], 'oligo-synthesis': ['Síntesis de oligos', 'Oligo synthesis', 'Síntese de oligos', '올리고 합성'],
  'evolution': ['Evolución', 'Evolution', 'Evolução', '진화'], 'diagnostics': ['Diagnóstico molecular', 'Molecular diagnostics', 'Diagnóstico molecular', '분자진단']
};
const IDX = { es: 0, en: 1, pt: 2, ko: 3 };
export const catLabel = (c, lang) => (CATS[c] || [c, c, c, c])[IDX[lang]];

/* Servicios y herramientas: sólo páginas que existen en macrogen-es.com. [ruta, es, en, pt] */
export const SERVICES = {
  'sanger': ['servicios/secuenciacion-sanger', 'Secuenciación Sanger', 'Sanger sequencing', 'Sequenciação Sanger', '생어 시퀀싱'],
  'wps': ['servicios/secuenciacion-plasmido-completo', 'Secuenciación completa de plásmidos (WPS)', 'Whole plasmid sequencing (WPS)', 'Sequenciação completa de plasmídeos (WPS)', '전장 플라스미드 시퀀싱 (WPS)'],
  'wgs': ['servicios/wgs-genoma-completo', 'Genoma completo (WGS)', 'Whole genome sequencing (WGS)', 'Genoma completo (WGS)', '전장 유전체 시퀀싱 (WGS)'],
  'wes': ['servicios/wes-exoma', 'Exoma completo (WES)', 'Whole exome sequencing (WES)', 'Exoma completo (WES)', '전장 엑솜 시퀀싱 (WES)'],
  'rnaseq': ['servicios/rna-seq-transcriptoma', 'RNA-Seq · transcriptoma', 'RNA-Seq · transcriptome', 'RNA-Seq · transcriptoma', 'RNA-Seq · 전사체'],
  'singlecell': ['servicios/single-cell', 'Single Cell', 'Single cell sequencing', 'Single Cell', '단일세포 시퀀싱'],
  'metagenomics': ['servicios/metagenomica-16s', 'Metagenómica', 'Metagenomics', 'Metagenómica', '메타게놈 분석'],
  'epigenome': ['servicios/epigenoma', 'Epigenoma', 'Epigenome', 'Epigenoma', '후성유전체'],
  'fragments': ['servicios/analisis-de-fragmentos', 'Análisis de fragmentos', 'Fragment analysis', 'Análise de fragmentos', '프래그먼트 분석'],
  'identification': ['servicios/identificacion-bacteriana-16s', 'Identificación microbiana 16S/ITS', '16S/ITS microbial identification', 'Identificação microbiana 16S/ITS', '16S/ITS 미생물 동정'],
  'cellline': ['servicios/autenticacion-lineas-celulares-str', 'Autenticación de líneas celulares (STR)', 'Cell line authentication (STR)', 'Autenticação de linhas celulares (STR)', '세포주 인증 (STR)'],
  'microarrays': ['servicios/microarrays', 'Microarrays', 'Microarrays', 'Microarrays', '마이크로어레이'],
  'bioinformatics': ['servicios/bioinformatica', 'Bioinformática', 'Bioinformatics', 'Bioinformática', '생물정보학'],
  'oligos-dna': ['servicios/sintesis-oligos-adn', 'Síntesis de oligos de ADN', 'DNA oligo synthesis', 'Síntese de oligos de ADN', 'DNA 올리고 합성'],
  'oligos-rna': ['servicios/sintesis-oligos-arn', 'Síntesis de oligos de ARN', 'RNA oligo synthesis', 'Síntese de oligos de ARN', 'RNA 올리고 합성'],
  'peptides': ['servicios/sintesis-peptidos', 'Síntesis de péptidos', 'Peptide synthesis', 'Síntese de péptidos', '펩타이드 합성'],
  'genesynthesis': ['servicios/sintesis-de-genes', 'Síntesis de genes', 'Gene synthesis', 'Síntese de genes', '유전자 합성'],
  'primer-designer': ['recursos/primer-designer', 'Primer Designer', 'Primer Designer', 'Primer Designer', 'Primer Designer'],
  'read-calculator': ['recursos/calculadora-de-lecturas', 'Calculadora de lecturas', 'Read calculator', 'Calculadora de leituras', '리드 계산기']
};
/* Lectura recomendada (el blog está en español). Primero por servicio, después por categoría. */
const POSTS = {
  ngs: ['blog/que-es-ngs', 'Qué es la secuenciación NGS', 'What NGS is (in Spanish)', 'O que é a NGS (em espanhol)', 'NGS 시퀀싱이란 (스페인어)'],
  sanger: ['blog/que-es-secuenciacion-sanger', 'Qué es la secuenciación Sanger', 'What Sanger sequencing is (in Spanish)', 'O que é a sequenciação Sanger (em espanhol)', '생어 시퀀싱이란 (스페인어)'],
  matrix: ['blog/wgs-wes-targeted-matriz', 'WGS, WES o panel: cómo elegir', 'WGS, WES or panel: how to choose (in Spanish)', 'WGS, WES ou painel: como escolher (em espanhol)', 'WGS, WES, 패널: 선택 가이드 (스페인어)'],
  meta: ['blog/metagenomica-herramientas', 'Herramientas de metagenómica', 'Metagenomics tools (in Spanish)', 'Ferramentas de metagenómica (em espanhol)', '메타게놈 분석 도구 (스페인어)'],
  id16s: ['blog/identificacion-microbiana-16s', 'Identificación microbiana por 16S', '16S microbial identification (in Spanish)', 'Identificação microbiana por 16S (em espanhol)', '16S 미생물 동정 (스페인어)'],
  oligos: ['blog/dna-oligos-guia-tecnica', 'Guía técnica de oligos de ADN', 'DNA oligos technical guide (in Spanish)', 'Guia técnico de oligos de ADN (em espanhol)', 'DNA 올리고 기술 가이드 (스페인어)'],
  cover: ['blog/cobertura-secuenciacion', 'Cobertura de secuenciación', 'Sequencing coverage (in Spanish)', 'Cobertura de sequenciação (em espanhol)', '시퀀싱 커버리지 (스페인어)'],
  qc: ['blog/control-calidad-adn-arn-ngs', 'Control de calidad de ADN y ARN', 'DNA and RNA quality control (in Spanish)', 'Controlo de qualidade de ADN e ARN (em espanhol)', 'DNA·RNA 품질 관리 (스페인어)'],
  blog: ['blog', 'Blog técnico de Macrogen', 'Macrogen technical blog (in Spanish)', 'Blogue técnico da Macrogen (em espanhol)', 'Macrogen 기술 블로그 (스페인어)']
};
const BY_SVC = { sanger: 'sanger', wgs: 'matrix', wes: 'matrix', rnaseq: 'ngs', singlecell: 'ngs', epigenome: 'ngs', bioinformatics: 'ngs', metagenomics: 'meta', identification: 'id16s', 'oligos-dna': 'oligos', 'oligos-rna': 'oligos', 'primer-designer': 'oligos', 'read-calculator': 'cover' };
const BY_CAT = { sequencing: 'ngs', genomics: 'ngs', 'dna-rna': 'sanger', 'lab-techniques': 'qc', microbiology: 'id16s', 'oligo-synthesis': 'oligos', bioinformatics: 'cover' };
const pick = (row, lang) => ({ path: row[0], label: row[1 + IDX[lang]] });
export const serviceFor = (entry, lang) => entry.svc && SERVICES[entry.svc] ? pick(SERVICES[entry.svc], lang) : null;
export const resourceFor = (entry, lang) => pick(POSTS[BY_SVC[entry.svc] || BY_CAT[entry.c] || 'blog'], lang);

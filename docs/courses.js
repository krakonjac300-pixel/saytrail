import { starters } from './starters.js'
import { addGerman } from './german.js'
import { expand } from './topics.js'
import { extendSlovenian } from './curriculum.js'
import { words, extra, tips, variants } from './slovenian.js'
// Index order is stable because saved answers refer to phrase numbers.
export const topics = [
  ['First conversations', 'messages-square', 'Start with a greeting and leave on a friendly note.'],
  ['At the café', 'coffee', 'Ask for something to eat or drink.'],
  ['Simple answers', 'hand', 'Give a clear answer and smooth over a mistake.'],
  ['Getting around', 'map-pin', 'Find the places you need in a new town.'],
  ['Counting to four', 'hash', 'Use small numbers for everyday errands.'],
  ['Everyday time', 'clock', 'Talk about when something happens.'],
  ['Meeting someone', 'contact', 'Introduce yourself to a new friend.'],
  ['Ordering lunch', 'utensils', 'Make a request and settle the bill.'],
  ['Asking for help', 'life-buoy', 'Keep talking when you get stuck.'],
  ['Finding your way', 'signpost', 'Ask for directions and follow them.'],
  ['Making plans', 'calendar-days', 'Arrange a time to see someone.'],
  ['At the market', 'shopping-bag', 'Ask about a price and make a purchase.'],
  ['At the hotel', 'bed', 'Check in and find your room.'],
  ['Train travel', 'train-front', 'Get a ticket and find your platform.'],
  ['Talking about needs', 'heart', 'Tell someone how you feel.'],
  ['Small talk', 'sun', 'Find common ground.'],
  ['Staying connected', 'phone', 'Keep in touch after a visit.'],
  ['Wrapping up', 'send', 'Say farewell and make plans to return.'],
]
const prompts =
  'Hello|Good morning|Thank you|Goodbye|Water|Coffee|Bread|Milk|Yes|No|Please|Sorry|Station|Hotel|Street|Airport|One|Two|Three|Four|Today|Tomorrow|Now|Later|My name is Alex.|What is your name?|Nice to meet you.|Where are you from?|A table for two, please.|I would like a coffee.|The bill, please.|Can I pay by card?|I do not understand.|Can you repeat that?|More slowly, please.|Can you help me?|Where is the station?|Turn left.|Turn right.|Go straight ahead.|Are you free tomorrow?|At what time?|At six.|See you tomorrow.|How much is it?|It is too expensive.|Do you have another one?|I will take it.|I have a reservation.|Is breakfast included?|Where is the elevator?|The key, please.|A ticket to Madrid, please.|What time does it leave?|Which platform?|Is this seat free?|I am hungry.|I am thirsty.|I am cold.|I need a doctor.|How are you?|Very well, thank you.|It is hot today.|I like this place.|What is your number?|Can you write it down?|I will call you later.|Send me a message.|I have to go.|Thanks for everything.|Have a good trip!|See you soon!'.split(
    '|',
  )
const rows = `es-ES|Spanish|Hola|Buenos días|Gracias|Adiós|Agua|Café|Pan|Leche|Sí|No|Por favor|Lo siento|Estación|Hotel|Calle|Aeropuerto|Uno|Dos|Tres|Cuatro|Hoy|Mañana|Ahora|Luego|Me llamo Alex.|¿Cómo te llamas?|Mucho gusto.|¿De dónde eres?|Una mesa para dos, por favor.|Quisiera un café.|La cuenta, por favor.|¿Puedo pagar con tarjeta?|No entiendo.|¿Puedes repetirlo?|Más despacio, por favor.|¿Puedes ayudarme?|¿Dónde está la estación?|Gira a la izquierda.|Gira a la derecha.|Sigue recto.|¿Tienes tiempo mañana?|¿A qué hora?|A las seis.|Hasta mañana.|¿Cuánto cuesta?|Es demasiado caro.|¿Tienes otro?|Me lo llevo.|Tengo una reserva.|¿Está incluido el desayuno?|¿Dónde está el ascensor?|La llave, por favor.|Un billete a Madrid, por favor.|¿A qué hora sale?|¿En qué andén?|¿Está libre este asiento?|Tengo hambre.|Tengo sed.|Tengo frío.|Necesito un médico.|¿Cómo estás?|Muy bien, gracias.|Hoy hace calor.|Me gusta este lugar.|¿Cuál es tu número?|¿Puedes escribirlo?|Te llamo luego.|Mándame un mensaje.|Tengo que irme.|Gracias por todo.|¡Buen viaje!|¡Hasta pronto!
fr-FR|French|Salut|Bonjour|Merci|Au revoir|Eau|Café|Pain|Lait|Oui|Non|S’il vous plaît|Pardon|Gare|Hôtel|Rue|Aéroport|Un|Deux|Trois|Quatre|Aujourd’hui|Demain|Maintenant|Plus tard|Je m’appelle Alex.|Comment tu t’appelles ?|Enchanté.|Tu viens d’où ?|Une table pour deux, s’il vous plaît.|Je voudrais un café.|L’addition, s’il vous plaît.|Je peux payer par carte ?|Je ne comprends pas.|Tu peux répéter ?|Plus lentement, s’il vous plaît.|Tu peux m’aider ?|Où est la gare ?|Tourne à gauche.|Tourne à droite.|Va tout droit.|Tu es libre demain ?|À quelle heure ?|À six heures.|À demain.|Combien ça coûte ?|C’est trop cher.|Vous en avez un autre ?|Je le prends.
de-DE|German|Hallo|Guten Morgen|Danke|Auf Wiedersehen|Wasser|Kaffee|Brot|Milch|Ja|Nein|Bitte|Entschuldigung|Bahnhof|Hotel|Straße|Flughafen|Eins|Zwei|Drei|Vier|Heute|Morgen|Jetzt|Später|Ich heiße Alex.|Wie heißt du?|Freut mich.|Woher kommst du?|Einen Tisch für zwei, bitte.|Ich hätte gern einen Kaffee.|Die Rechnung, bitte.|Kann ich mit Karte zahlen?|Ich verstehe nicht.|Kannst du das wiederholen?|Langsamer, bitte.|Kannst du mir helfen?|Wo ist der Bahnhof?|Bieg links ab.|Bieg rechts ab.|Geh geradeaus.
it-IT|Italian|Ciao|Buongiorno|Grazie|Arrivederci|Acqua|Caffè|Pane|Latte|Sì|No|Per favore|Mi dispiace|Stazione|Hotel|Strada|Aeroporto|Uno|Due|Tre|Quattro|Oggi|Domani|Adesso|Più tardi|Mi chiamo Alex.|Come ti chiami?|Piacere.|Di dove sei?|Un tavolo per due, per favore.|Vorrei un caffè.|Il conto, per favore.|Posso pagare con la carta?|Non capisco.|Puoi ripetere?|Più lentamente, per favore.|Puoi aiutarmi?|Dov’è la stazione?|Gira a sinistra.|Gira a destra.|Vai dritto.
pt-BR|Portuguese|Olá|Bom dia|Obrigado|Tchau|Água|Café|Pão|Leite|Sim|Não|Por favor|Desculpe|Estação|Hotel|Rua|Aeroporto|Um|Dois|Três|Quatro|Hoje|Amanhã|Agora|Mais tarde|Meu nome é Alex.|Como você se chama?|Prazer.|De onde você é?|Uma mesa para dois, por favor.|Eu gostaria de um café.|A conta, por favor.|Posso pagar com cartão?
ja-JP|Japanese|こんにちは|おはようございます|ありがとう|さようなら|水|コーヒー|パン|牛乳|はい|いいえ|お願いします|ごめんなさい|駅|ホテル|通り|空港|一|二|三|四|今日|明日|今|後で|アレックスです。|お名前は何ですか？|はじめまして。|出身はどこですか？|二人です。|コーヒーをお願いします。|お会計をお願いします。|カードで払えますか？|分かりません。|もう一度言ってくれますか？|もっとゆっくりお願いします。|手伝ってくれますか？
ko-KR|Korean|안녕하세요|좋은 아침이에요|감사합니다|안녕히 가세요|물|커피|빵|우유|네|아니요|부탁합니다|미안합니다|역|호텔|거리|공항|하나|둘|셋|넷|오늘|내일|지금|나중에
zh-CN|Mandarin Chinese|你好|早上好|谢谢|再见|水|咖啡|面包|牛奶|是|不是|请|对不起|车站|酒店|街道|机场|一|二|三|四|今天|明天|现在|稍后
ar|Arabic|مرحبًا|صباح الخير|شكرًا|مع السلامة|ماء|قهوة|خبز|حليب|نعم|لا|من فضلك|آسف|محطة|فندق|شارع|مطار|واحد|اثنان|ثلاثة|أربعة|اليوم|غدًا|الآن|لاحقًا
ca|Catalan|Hola|Bon dia|Gràcies|Adeu|Aigua|Cafè|Pa|Llet|Sí|No|Si us plau|Ho sento|Estació|Hotel|Carrer|Aeroport|Un|Dos|Tres|Quatre|Avui|Demà|Ara|Més tard
cs|Czech|Ahoj|Dobré ráno|Děkuji|Na shledanou|Voda|Káva|Chléb|Mléko|Ano|Ne|Prosím|Promiňte|Nádraží|Hotel|Ulice|Letiště|Jeden|Dva|Tři|Čtyři|Dnes|Zítra|Teď|Později
da|Danish|Hej|Godmorgen|Tak|Farvel|Vand|Kaffe|Brød|Mælk|Ja|Nej|Vær venlig|Undskyld|Station|Hotel|Gade|Lufthavn|En|To|Tre|Fire|I dag|I morgen|Nu|Senere
nl|Dutch|Hallo|Goedemorgen|Dank je|Tot ziens|Water|Koffie|Brood|Melk|Ja|Nee|Alsjeblieft|Sorry|Station|Hotel|Straat|Luchthaven|Een|Twee|Drie|Vier|Vandaag|Morgen|Nu|Later
eo|Esperanto|Saluton|Bonan matenon|Dankon|Ĝis revido|Akvo|Kafo|Pano|Lakto|Jes|Ne|Bonvolu|Pardonu|Stacidomo|Hotelo|Strato|Flughaveno|Unu|Du|Tri|Kvar|Hodiaŭ|Morgaŭ|Nun|Poste
fi|Finnish|Hei|Hyvää huomenta|Kiitos|Näkemiin|Vesi|Kahvi|Leipä|Maito|Kyllä|Ei|Ole hyvä|Anteeksi|Asema|Hotelli|Katu|Lentokenttä|Yksi|Kaksi|Kolme|Neljä|Tänään|Huomenna|Nyt|Myöhemmin
el|Greek|Γεια σου|Καλημέρα|Ευχαριστώ|Αντίο|Νερό|Καφές|Ψωμί|Γάλα|Ναι|Όχι|Παρακαλώ|Συγγνώμη|Σταθμός|Ξενοδοχείο|Οδός|Αεροδρόμιο|Ένα|Δύο|Τρία|Τέσσερα|Σήμερα|Αύριο|Τώρα|Αργότερα
ht|Haitian Creole|Bonjou|Bon maten|Mèsi|Orevwa|Dlo|Kafe|Pen|Lèt|Wi|Non|Tanpri|Padon|Estasyon|Otèl|Ri|Ayewopò|Youn|De|Twa|Kat|Jodi a|Demen|Kounye a|Pita
he|Hebrew|שלום|בוקר טוב|תודה|להתראות|מים|קפה|לחם|חלב|כן|לא|בבקשה|סליחה|תחנה|מלון|רחוב|שדה תעופה|אחת|שתיים|שלוש|ארבע|היום|מחר|עכשיו|אחר כך
hi|Hindi|नमस्ते|सुप्रभात|धन्यवाद|अलविदा|पानी|कॉफ़ी|रोटी|दूध|हाँ|नहीं|कृपया|माफ़ कीजिए|स्टेशन|होटल|सड़क|हवाई अड्डा|एक|दो|तीन|चार|आज|कल|अभी|बाद में
hu|Hungarian|Szia|Jó reggelt|Köszönöm|Viszontlátásra|Víz|Kávé|Kenyér|Tej|Igen|Nem|Kérlek|Bocsánat|Állomás|Szálloda|Utca|Repülőtér|Egy|Kettő|Három|Négy|Ma|Holnap|Most|Később
id|Indonesian|Halo|Selamat pagi|Terima kasih|Selamat tinggal|Air|Kopi|Roti|Susu|Ya|Tidak|Tolong|Maaf|Stasiun|Hotel|Jalan|Bandara|Satu|Dua|Tiga|Empat|Hari ini|Besok|Sekarang|Nanti
ga|Irish|Dia duit|Maidin mhaith|Go raibh maith agat|Slán|Uisce|Caife|Arán|Bainne|Tá|Níl|Le do thoil|Tá brón orm|Stáisiún|Óstán|Sráid|Aerfort|A haon|A dó|A trí|A ceathair|Inniu|Amárach|Anois|Níos déanaí
la|Latin|Salvē|Bonum māne|Grātiās tibi agō|Valē|Aqua|Coffea|Pānis|Lac|Ita|Minimē|Quaesō|Ignōsce mihi|Statiō|Dēversōrium|Via|Aeroportus|Ūnus|Duo|Trēs|Quattuor|Hodiē|Crās|Nunc|Posteā
nb|Norwegian (Bokmål)|Hei|God morgen|Takk|Ha det|Vann|Kaffe|Brød|Melk|Ja|Nei|Vær så snill|Unnskyld|Stasjon|Hotell|Gate|Flyplass|En|To|Tre|Fire|I dag|I morgen|Nå|Senere
pl|Polish|Cześć|Dzień dobry|Dziękuję|Do widzenia|Woda|Kawa|Chleb|Mleko|Tak|Nie|Proszę|Przepraszam|Dworzec|Hotel|Ulica|Lotnisko|Jeden|Dwa|Trzy|Cztery|Dzisiaj|Jutro|Teraz|Później
ro|Romanian|Salut|Bună dimineața|Mulțumesc|La revedere|Apă|Cafea|Pâine|Lapte|Da|Nu|Te rog|Îmi pare rău|Gară|Hotel|Stradă|Aeroport|Unu|Doi|Trei|Patru|Azi|Mâine|Acum|Mai târziu
ru|Russian|Привет|Доброе утро|Спасибо|До свидания|Вода|Кофе|Хлеб|Молоко|Да|Нет|Пожалуйста|Извините|Вокзал|Отель|Улица|Аэропорт|Один|Два|Три|Четыре|Сегодня|Завтра|Сейчас|Позже
gd|Scottish Gaelic|Halò|Madainn mhath|Tapadh leat|Mar sin leat|Uisge|Cofaidh|Aran|Bainne|Tha|Chan eil|Mas e do thoil e|Tha mi duilich|Stèisean|Taigh-òsta|Sràid|Port-adhair|Aon|Dà|Trì|Ceithir|An-diugh|A-màireach|A-nis|Nas fhaide air adhart
sw|Swahili|Hujambo|Habari za asubuhi|Asante|Kwaheri|Maji|Kahawa|Mkate|Maziwa|Ndiyo|Hapana|Tafadhali|Samahani|Kituo|Hoteli|Barabara|Uwanja wa ndege|Moja|Mbili|Tatu|Nne|Leo|Kesho|Sasa|Baadaye
sv|Swedish|Hej|God morgon|Tack|Hej då|Vatten|Kaffe|Bröd|Mjölk|Ja|Nej|Snälla|Förlåt|Station|Hotell|Gata|Flygplats|Ett|Två|Tre|Fyra|Idag|Imorgon|Nu|Senare
tr|Turkish|Merhaba|Günaydın|Teşekkürler|Hoşça kal|Su|Kahve|Ekmek|Süt|Evet|Hayır|Lütfen|Üzgünüm|İstasyon|Otel|Sokak|Havalimanı|Bir|İki|Üç|Dört|Bugün|Yarın|Şimdi|Sonra
uk|Ukrainian|Привіт|Доброго ранку|Дякую|До побачення|Вода|Кава|Хліб|Молоко|Так|Ні|Будь ласка|Вибачте|Вокзал|Готель|Вулиця|Аеропорт|Один|Два|Три|Чотири|Сьогодні|Завтра|Зараз|Пізніше
vi|Vietnamese|Xin chào|Chào buổi sáng|Cảm ơn|Tạm biệt|Nước|Cà phê|Bánh mì|Sữa|Vâng|Không|Làm ơn|Xin lỗi|Nhà ga|Khách sạn|Đường phố|Sân bay|Một|Hai|Ba|Bốn|Hôm nay|Ngày mai|Bây giờ|Sau đó
cy|Welsh|Helo|Bore da|Diolch|Hwyl fawr|Dŵr|Coffi|Bara|Llaeth|Ie|Na|Os gwelwch yn dda|Mae’n ddrwg gen i|Gorsaf|Gwesty|Stryd|Maes awyr|Un|Dau|Tri|Pedwar|Heddiw|Yfory|Nawr|Yn nes ymlaen
yi|Yiddish|העלא|גוט מאָרגן|אַ דאַנק|אַ גוטן טאָג|וואַסער|קאַווע|ברויט|מילך|יאָ|ניין|ביטע|אַנטשולדיקט|סטאַנציע|האָטעל|גאַס|אַעראָפּאָרט|איין|צוויי|דריי|פֿיר|הײַנט|מאָרגן|איצט|שפּעטער
zu|Zulu|Sawubona|Sawubona ekuseni|Ngiyabonga|Hamba kahle|Amanzi|Ikhofi|Isinkwa|Ubisi|Yebo|Cha|Ngiyacela|Ngiyaxolisa|Isiteshi|Ihhotela|Umgwaqo|Isikhumulo sezindiza|Kunye|Kubili|Kuthathu|Kune|Namuhla|Kusasa|Manje|Kamuva`
export const courses = {}
function add(tag, name, words, meanings = prompts, units = topics) {
  const id = tag.split('-')[0]
  courses[id] = {
    id,
    tag,
    name,
    items: words.map((word, i) => ({ i, word, hint: meanings[i] })),
    units: units.slice(0, words.length / 4),
  }
}
for (const row of rows.split('\n')) {
  const [tag, name, ...words] = row.split('|')
  const hints = [...prompts]
  if (['ga', 'gd'].includes(tag)) {
    hints[8] = 'It is (in existence)'
    hints[9] = 'It is not (in existence)'
  }
  if (tag === 'ja-JP') hints[28] = 'There are two of us.'
  add(tag, name, words, hints)
}
add(
  'en-US',
  'English',
  prompts.slice(0, 48),
  courses.es.items.map((x) => x.word),
)
const slPrompts = [...prompts, ...extra.flatMap((row) => row[3].split('|'))]
slPrompts[52] = 'A ticket to Ljubljana, please.'
add('sl-SI', 'Slovenian', words, slPrompts, [...topics, ...extra.map((row) => row.slice(0, 3))])
Object.assign(courses.sl, { tips: [...tips], variants })
extendSlovenian(courses.sl)
const short = [
  ['First words', 'messages-square', 'Try four useful expressions.'],
  ['Everyday words', 'book-open', 'Build your working vocabulary.'],
  topics[4],
]
const numbers = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
for (const [tag, name, a, b, c, d, nums] of [
  [
    'nv',
    'Navajo',
    'Yáʼátʼééh',
    'Ahéheeʼ',
    'Hello',
    'Thank you',
    'łáaʼii naaki tááʼ dį́į́ʼ ashdlaʼ hastą́ą́ tsostsʼid tseebíí náhástʼéí neeznáá',
  ],
  [
    'haw',
    'Hawaiian',
    'Aloha',
    'Mahalo',
    'Hello',
    'Thank you',
    'ʻekahi ʻelua ʻekolu ʻehā ʻelima ʻeono ʻehiku ʻewalu ʻeiwa ʻumi',
  ],
  [
    'gn',
    'Guaraní',
    'Mba’éichapa reiko?',
    'Moõguápa nde?',
    'How are you?',
    'Where are you from?',
    'peteĩ mokõi mbohapy irundy po poteĩ pokõi poapy porundy pa',
  ],
  ['yue-HK', 'Cantonese', '你好', '多謝', 'Hello', 'Thank you for a gift', '一 二 三 四 五 六 七 八 九 十'],
  ['wuu', 'Shanghainese', '侬好', '饭吃过伐？', 'Hello', 'Have you eaten?', '一 二 三 四 五 六 七 八 九 十'],
])
  add(
    tag,
    name,
    [a, b, ...nums.split(' ')],
    [c, d, ...numbers],
    [
      short[0],
      ['Three to six', 'hash', 'Practice counting from three to six.'],
      ['Seven to ten', 'hash', 'Count up to ten.'],
    ],
  )
add(
  'tlh',
  'Klingon',
  ['nuqneH', "HIja'", "ghobe'", 'maj', 'jIyaj', "jIyajbe'", "majQa'", 'HIghoS', "wa'", "cha'", 'wej', 'loS'],
  [
    'What do you want?',
    'Yes',
    'No',
    'Good!',
    'I understand',
    'I do not understand',
    'Well done!',
    'Come here!',
    ...numbers,
  ],
  short,
)
add(
  'qhv',
  'High Valyrian',
  [
    'Rytsas',
    'Kostilus',
    'Kirimvose',
    'Geros ilas',
    'Biarvose',
    'avero',
    'zentys',
    'riña',
    'mēre',
    'lanta',
    'hāre',
    'izula',
  ],
  ['Hello', 'Please', 'Thank you', 'Goodbye', 'You are welcome', 'Grape', 'Guest', 'Girl', ...numbers],
  short,
)
for (const [tag, name, ...words] of starters) {
  add(tag, name, words)
  courses[tag.split('-')[0]].starter = true
}
for (const course of Object.values(courses)) expand(course)
addGerman(courses.de)
courses.de.variants = {
  0: ['Guten Tag', 'Hi'],
  2: ['Danke schön', 'Dankeschön', 'Vielen Dank'],
  3: ['Tschüss', 'Tschüs'],
  11: ['Es tut mir leid', 'Tut mir leid'],
  14: ['Strasse'],
  24: ['Ich heisse Alex', 'Mein Name ist Alex', 'Ich bin Alex'],
  25: ['Wie heisst du', 'Wie heißen Sie', 'Wie heissen Sie'],
  26: ['Freut mich sehr', 'Schön, dich kennenzulernen'],
  27: ['Wo kommst du her', 'Woher kommen Sie'],
  28: ['Einen Tisch für zwei Personen, bitte'],
  29: ['Ich hätte gerne einen Kaffee', 'Ich möchte einen Kaffee', 'Einen Kaffee, bitte'],
  30: ['Bitte die Rechnung'],
  31: ['Kann ich mit Karte bezahlen', 'Kann ich per Karte zahlen'],
  32: ['Das verstehe ich nicht'],
  33: ['Können Sie das wiederholen', 'Kannst du das bitte wiederholen'],
  34: ['Bitte langsamer'],
  35: ['Können Sie mir helfen'],
  36: ['Wo befindet sich der Bahnhof'],
}

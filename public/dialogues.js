// A short listening passage, a second question and a language-specific coaching note.
// Each row has two alternatives. Learners can request a different drink on a later visit.
const text = `es|Buenos días. ¿Agua o café?|¿Algo más?|Put por favor after an order. Un café is one coffee. Agua uses el in the singular but remains feminine.|Agua, por favor.|Un café, por favor.
fr|Bonjour. De l’eau ou du café ?|Et avec ça ?|Use de l’eau for some water and un café for one coffee. Add s’il vous plaît when ordering.|De l’eau, s’il vous plaît.|Un café, s’il vous plaît.
de|Guten Morgen. Wasser oder Kaffee?|Sonst noch etwas?|Capitalize nouns. At a counter, attach bitte to a short request. Einen marks a masculine object.|Wasser, bitte.|Einen Kaffee, bitte.
it|Buongiorno. Acqua o caffè?|Vuole altro?|Caffè ends on a stressed vowel. Use un for one coffee and per favore to soften the request.|Acqua, per favore.|Un caffè, per favore.
pt|Bom dia. Água ou café?|Mais alguma coisa?|Use por favor after a request. Obrigado and obrigada vary with the speaker.|Água, por favor.|Um café, por favor.
ja|おはようございます。水とコーヒー、どちらにしますか？|ほかに何かいかがですか？|Place を after the item and お願いします at the end. In this use を sounds like o.|水をお願いします。|コーヒーをお願いします。
ko|안녕하세요. 물 드릴까요, 커피 드릴까요?|더 필요한 것이 있으세요?|Put the item before 주세요 for a polite request. 물 has a final consonant.|물 주세요.|커피 주세요.
zh|早上好。要水还是咖啡？|还要别的吗？|还是 connects alternatives in a question. 一杯 counts one cup or glass.|请给我一杯水。|请给我一杯咖啡。
ar|صباح الخير. ماء أم قهوة؟|هل تريد شيئًا آخر؟|Read from right to left. أم separates choices here. من فضلك softens a request.|ماء من فضلك.|قهوة من فضلك.
ca|Bon dia. Aigua o cafè?|Alguna cosa més?|The accent on cafè marks a stressed open vowel. Si us plau adds politeness.|Aigua, si us plau.|Un cafè, si us plau.
cs|Dobré ráno. Vodu, nebo kávu?|Ještě něco?|Compare voda and káva with the object forms vodu and kávu. Prosím adds politeness.|Vodu, prosím.|Kávu, prosím.
da|Godmorgen. Vand eller kaffe?|Ellers andet?|Eller offers alternatives. Tak after a short order can mean please.|Vand, tak.|En kop kaffe, tak.
nl|Goedemorgen. Water of koffie?|Nog iets anders?|Use graag for a request. Of between two items means or.|Graag water.|Graag koffie.
eo|Bonan matenon. Ĉu akvon aŭ kafon?|Ĉu ion alian?|The ending n marks a direct object. Compare akvo with akvon and kafo with kafon.|Akvon, mi petas.|Kafon, mi petas.
fi|Hyvää huomenta. Vettä vai kahvia?|Muuta?|Notice the partitive forms vettä and kahvia for unspecified amounts. Vai asks for a choice.|Vettä, kiitos.|Kahvia, kiitos.
el|Καλημέρα. Νερό ή καφέ;|Κάτι άλλο;|Greek uses a raised accent to mark stress and a semicolon as its question mark. Compare καφές with καφέ.|Νερό, παρακαλώ.|Έναν καφέ, παρακαλώ.
ht|Bonjou. Dlo oswa kafe?|Ou vle lòt bagay?|Oswa joins alternatives. Souple makes a short request polite.|Dlo, souple.|Kafe, souple.
he|בוקר טוב. מים או קפה?|עוד משהו?|Read from right to left. או means or. Add בבקשה at the end of the order.|מים בבקשה.|קפה בבקשה.
hi|नमस्ते। पानी या कॉफ़ी?|और कुछ चाहिए?|या connects the two choices. दीजिए is a respectful way to ask someone to give you something.|पानी दीजिए।|कॉफ़ी दीजिए।
hu|Jó reggelt! Vizet vagy kávét?|Még valamit?|The object ending t changes víz to vizet and kávé to kávét. Kérek expresses a request.|Vizet kérek.|Kávét kérek.
id|Selamat pagi. Air atau kopi?|Ada lagi?|Air means water here. Use atau to offer alternatives and tolong to make a request.|Tolong beri saya air.|Tolong beri saya kopi.
ga|Dia duit. Uisce nó caife?|Aon rud eile?|Nó joins alternatives. Le do thoil is the polite expression for one person.|Uisce, le do thoil.|Caife, le do thoil.
la|Salvē! Aquam an coffeam?|Aliquid aliud?|Notice the object endings in aquam and coffeam. Coffee is modern Latin vocabulary.|Aquam, quaesō.|Coffeam, quaesō.
nb|God morgen. Vann eller kaffe?|Noe annet?|Eller means or. A short order followed by takk is polite.|Vann, takk.|Kaffe, takk.
pl|Dzień dobry. Wodę czy kawę?|Coś jeszcze?|The object forms wodę and kawę end in ę. Proszę can introduce the order.|Poproszę wodę.|Poproszę kawę.
ro|Bună dimineața. Apă sau cafea?|Mai doriți ceva?|Sau links alternatives. Vă rog addresses someone politely.|Apă, vă rog.|O cafea, vă rog.
ru|Доброе утро. Воду или кофе?|Что-нибудь ещё?|The object form of вода is воду. Кофе stays the same here.|Воду, пожалуйста.|Кофе, пожалуйста.
gd|Madainn mhath. Uisge no cofaidh?|Rud sam bith eile?|No means or. Use mas e do thoil e when speaking to one person informally.|Uisge, mas e do thoil e.|Cofaidh, mas e do thoil e.
sw|Habari za asubuhi? Maji au kahawa?|Ungependa kitu kingine?|Ningependa means I would like. Au means or.|Ningependa maji.|Ningependa kahawa.
sv|God morgon. Vatten eller kaffe?|Något mer?|Eller links alternatives. Tack after your choice is a polite way to order.|Vatten, tack.|Kaffe, tack.
tr|Günaydın. Su mu, kahve mi?|Başka bir şey ister misiniz?|The question particle changes with the preceding vowel. Compare su mu with kahve mi.|Su, lütfen.|Kahve, lütfen.
uk|Доброго ранку. Воду чи каву?|Щось іще?|The object forms воду and каву end in у. Use будь ласка to make the request polite.|Воду, будь ласка.|Каву, будь ласка.
vi|Chào bạn. Nước hay cà phê?|Bạn muốn thêm gì không?|Hay offers a choice. Cho tôi introduces a request. Keep the tone marks when writing.|Cho tôi nước.|Cho tôi cà phê.
cy|Bore da. Dŵr neu goffi?|Rhywbeth arall?|After neu the initial consonant in coffi softens to g. Use coffi on its own.|Dŵr, os gwelwch yn dda.|Coffi, os gwelwch yn dda.
yi|גוט מאָרגן. וואַסער אָדער קאַווע?|נאָך עפּעס?|Read from right to left. אָדער connects the two choices. ביטע makes a request polite.|וואַסער, ביטע.|קאַווע, ביטע.
zu|Sawubona. Ufuna amanzi noma ikhofi?|Kukhona okunye okufunayo?|Noma joins alternatives. Ngingathanda means I would like. Keep the noun prefixes.|Ngingathanda amanzi.|Ngingathanda ikhofi.
en|Good morning. Water or coffee?|Anything else?|Usa please para pedir algo. En una cafetería, a coffee significa una taza de café.|Water, please.|A coffee, please.
sl|Dobro jutro. Vodo ali kavo?|Še kaj želite?|Use the object forms vodo and kavo in an order. Compare them with voda and kava. Prosim makes a request polite.|Vodo, prosim.|Kavo, prosim.
yue|早晨。要水定咖啡？|仲要唔要其他嘢？|In spoken Cantonese 定 offers a choice. 唔該 is a polite expression for service.|唔該，畀杯水我。|唔該，畀杯咖啡我。`
export const dialogues = Object.fromEntries(
  text.split('\n').map((line) => {
    const [id, opening, follow, note, water, coffee] = line.split('|')
    return [id, { opening, follow, note, water, coffee }]
  }),
)
export const focusNotes = {
  nv: 'The mark ʼ signals a glottal stop. Keep the tone marks and nasal hooks when comparing number words.',
  haw: 'The ʻokina marks a consonant. A kahakō lengthens a vowel. Compare the first sounds in ʻekahi and ʻelua.',
  gn: 'Keep nasal vowels distinct. Read the marks in peteĩ and mokõi carefully before trying them from memory.',
  wuu: 'The written numerals overlap with other Chinese varieties. Use only a verified Shanghainese voice for sound practice.',
  tlh: 'Case changes the letters in Klingon. Preserve capital I and H. The apostrophe represents a sound.',
  qhv: 'Long vowels have a macron. Keep it when writing mēre. Number endings may depend on the noun class.',
}

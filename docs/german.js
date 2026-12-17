// Append whole stages after the original library so every saved lesson and stage keeps its ID.
const chapters = [
  [
    'Cases and everyday events',
    [
      [
        'At the lost property office',
        'Compare the accusative object with the dative recipient.',
        'Ich suche meinen Schlüssel.|I am looking for my key.',
        'Wem gehört diese Tasche?|Who owns this bag?',
        'Sie gehört meinem Bruder.|It belongs to my brother.',
        'Ich gebe ihm den Schlüssel.|I give him the key.',
      ],
      [
        'Moving into a flat',
        'Use the accusative for a destination and the dative for a location.',
        'Ich stelle die Lampe auf den Tisch.|I put the lamp on the table.',
        'Die Lampe steht auf dem Tisch.|The lamp is on the table.',
        'Wir hängen das Bild an die Wand.|We hang the picture on the wall.',
        'Das Bild hängt an der Wand.|The picture is hanging on the wall.',
      ],
      [
        'A missed connection',
        'Compare sein with haben in the conversational past.',
        'Wir sind zu spät losgefahren.|We left too late.',
        'Ich habe den Anschluss verpasst.|I missed the connection.',
        'Der nächste Bus ist ausgefallen.|The next bus was cancelled.',
        'Wir haben ein Taxi genommen.|We took a taxi.',
      ],
      [
        'A change of plans',
        'Notice how separable prefixes move to the end of a main clause.',
        'Wann fängt der Film an?|When does the film start?',
        'Ich hole dich um sieben ab.|I will pick you up at seven.',
        'Bring bitte eine Jacke mit.|Please bring a jacket along.',
        'Ich rufe dich später zurück.|I will call you back later.',
      ],
      [
        'A job interview',
        'Listen for the preposition that belongs with each verb.',
        'Ich interessiere mich für die Stelle.|I am interested in the position.',
        'Ich habe mich um die Stelle beworben.|I applied for the position.',
        'Wir warten auf Ihre Antwort.|We are waiting for your reply.',
        'Ich freue mich auf das Gespräch.|I am looking forward to the interview.',
      ],
    ],
  ],
  [
    'Connecting ideas',
    [
      [
        'Explaining a delay',
        'After weil and obwohl the conjugated verb goes last. After deshalb it comes second.',
        'Ich komme später, weil der Zug ausfällt.|I will arrive later because the train is cancelled.',
        'Deshalb nehme ich den Bus.|That is why I am taking the bus.',
        'Obwohl es regnet, gehe ich zu Fuß.|Although it is raining, I am walking.',
        'Ich hoffe, dass du noch da bist.|I hope you are still there.',
      ],
      [
        'Questions at reception',
        'In an indirect question, put the conjugated verb at the end.',
        'Wissen Sie, wann das Büro öffnet?|Do you know when the office opens?',
        'Ich frage mich, ob er heute kommt.|I wonder whether he is coming today.',
        'Sagen Sie mir bitte, wo ich warten soll.|Please tell me where I should wait.',
        'Niemand weiß, wie lange es dauert.|Nobody knows how long it will take.',
      ],
      [
        'Which neighbour?',
        'Choose the relative pronoun by its role inside the relative clause.',
        'Das ist der Mann, der uns geholfen hat.|That is the man who helped us.',
        'Das ist der Mann, den wir gestern trafen.|That is the man we met yesterday.',
        'Das ist die Frau, der ich geschrieben habe.|That is the woman I wrote to.',
        'Hier ist das Buch, von dem ich erzählt habe.|Here is the book I told you about.',
      ],
      [
        'Events in sequence',
        'Use als for a single past event and wenn for repeated events.',
        'Als ich ankam, war die Tür offen.|When I arrived, the door was open.',
        'Immer wenn ich anrief, war besetzt.|Whenever I called, the line was busy.',
        'Bevor ich ging, schloss ich das Fenster.|Before I left, I closed the window.',
        'Nachdem wir gegessen hatten, gingen wir spazieren.|After we had eaten, we went for a walk.',
      ],
      [
        'Purpose and intention',
        'Use um ... zu for a shared subject and damit when the subjects differ.',
        'Ich übe täglich, um sicherer zu sprechen.|I practise daily to speak more confidently.',
        'Sie spricht langsam, damit ich sie verstehe.|She speaks slowly so that I understand her.',
        'Er ging, ohne sich zu verabschieden.|He left without saying goodbye.',
        'Statt zu warten, rief ich an.|Instead of waiting, I called.',
      ],
    ],
  ],
  [
    'Conditions and consequences',
    [
      [
        'Imagining alternatives',
        'Use the second subjunctive to imagine a different present.',
        'Wenn ich mehr Zeit hätte, würde ich reisen.|If I had more time, I would travel.',
        'An deiner Stelle wäre ich vorsichtig.|If I were you, I would be careful.',
        'Wir könnten die Reise verschieben.|We could postpone the trip.',
        'Was würdest du anders machen?|What would you do differently?',
      ],
      [
        'Looking back with regret',
        'For an unreal past, combine hätte or wäre with the past participle.',
        'Hätte ich das gewusst, wäre ich geblieben.|Had I known that, I would have stayed.',
        'Wir hätten früher buchen sollen.|We should have booked earlier.',
        'Ohne deine Hilfe hätte ich es nicht geschafft.|Without your help I would not have managed it.',
        'Fast wäre der Plan gescheitert.|The plan almost failed.',
      ],
      [
        'Getting repairs done',
        'Distinguish a process with werden from a resulting state with sein.',
        'Die Brücke wird gerade repariert.|The bridge is being repaired right now.',
        'Die Straße ist gesperrt.|The road is closed.',
        'Der Schaden wurde gestern gemeldet.|The damage was reported yesterday.',
        'Die Ursache ist bereits gefunden worden.|The cause has already been found.',
      ],
      [
        'Negotiating a deadline',
        'Listen for limits expressed by sofern, es sei denn and nur wenn.',
        'Wir liefern morgen, sofern alles klappt.|We will deliver tomorrow provided everything works out.',
        'Ich komme, es sei denn, ich muss arbeiten.|I will come unless I have to work.',
        'Nur wenn alle zustimmen, gilt der Vertrag.|The agreement applies only if everyone agrees.',
        'Andernfalls brauchen wir mehr Zeit.|Otherwise we need more time.',
      ],
      [
        'Drawing conclusions',
        'Compare certainty, possibility and a claim attributed to someone else.',
        'Das muss ein Irrtum sein.|That must be a mistake.',
        'Er dürfte schon zu Hause sein.|He is probably home already.',
        'Sie könnte den Termin vergessen haben.|She might have forgotten the appointment.',
        'Er soll die Stadt verlassen haben.|He is said to have left the city.',
      ],
    ],
  ],
  [
    'Reporting and evaluating claims',
    [
      [
        'Reporting an interview',
        'The first subjunctive marks a reported claim without endorsing it.',
        'Die Zeugin sagt, sie sei allein gewesen.|The witness says she was alone.',
        'Er erklärt, er habe nichts gesehen.|He explains that he saw nothing.',
        'Sie betont, es gebe keine Beweise.|She stresses that there is no evidence.',
        'Der Sprecher kündigte an, man werde handeln.|The spokesperson announced that action would be taken.',
      ],
      [
        'Weighing evidence',
        'Distinguish an indication from a firm conclusion.',
        'Die Zahlen deuten auf eine Erholung hin.|The figures point to a recovery.',
        'Daraus lässt sich wenig ableiten.|Little can be inferred from that.',
        'Es bleibt abzuwarten, ob der Trend anhält.|It remains to be seen whether the trend continues.',
        'Die Daten allein reichen dafür nicht aus.|The data alone are insufficient for that.',
      ],
      [
        'Making concessions',
        'Use paired connectors to keep both sides of an argument in view.',
        'Zwar ist der Plan teuer, aber er spart Zeit.|The plan is expensive, granted, but it saves time.',
        'Trotz aller Bedenken stimmte sie zu.|Despite all her reservations, she agreed.',
        'Selbst wenn das stimmt, bleibt ein Problem.|Even if that is true, a problem remains.',
        'Dennoch halte ich den Versuch für sinnvoll.|Even so, I think the attempt is worthwhile.',
      ],
      [
        'Reading formal notices',
        'Unpack nouns into actions to recover who does what.',
        'Die Frist ist unbedingt einzuhalten.|The deadline must be met without fail.',
        'Bei Rückfragen stehen wir Ihnen zur Verfügung.|We are available if you have any questions.',
        'Der Antrag bedarf einer Begründung.|The application requires a statement of reasons.',
        'Änderungen bleiben vorbehalten.|Subject to change.',
      ],
      [
        'Clarifying a proposal',
        'Use a prepositional adverb to refer back to a whole idea.',
        'Worauf führen Sie das zurück?|What do you attribute that to?',
        'Es hängt davon ab, wer die Kosten trägt.|It depends on who bears the costs.',
        'Darauf haben wir uns bereits geeinigt.|We have already agreed on that.',
        'Ich möchte darauf hinweisen, dass die Frist bald abläuft.|I would like to point out that the deadline is approaching.',
      ],
    ],
  ],
  [
    'Nuance and argument',
    [
      [
        'Diplomatic disagreement',
        'Soften disagreement by qualifying how far a claim holds.',
        'Dem kann ich nur bedingt zustimmen.|I can agree with that only to a limited extent.',
        'So weit würde ich nicht gehen.|I would not go that far.',
        'Das greift meines Erachtens zu kurz.|In my view that falls short.',
        'Im Kern gebe ich Ihnen recht.|On the central point I agree with you.',
      ],
      [
        'Subtle changes in meaning',
        'Listen for the attitude implied by modal particles.',
        'Das ist ja interessant!|Well, that is interesting!',
        'Das weißt du doch.|You know that, after all.',
        'Wie ist das denn passiert?|How on earth did that happen?',
        'Dann machen wir es eben anders.|Then we will just do it differently.',
      ],
      [
        'Interpreting assumptions',
        'Compare an appearance, a supposed fact and a mistaken belief.',
        'Es sieht so aus, als hätte er recht.|It looks as though he were right.',
        'Die scheinbare Lösung schuf neue Probleme.|The apparent solution created new problems.',
        'Anscheinend wurde die Meldung übersehen.|Apparently the message was overlooked.',
        'Ich war davon ausgegangen, dass du Bescheid weißt.|I had assumed that you knew.',
      ],
      [
        'Dense written German',
        'Expand the participle before the noun into a relative clause.',
        'Die gestern beschlossene Regel gilt ab Mai.|The rule adopted yesterday applies from May.',
        'Die noch zu klärende Frage betrifft die Kosten.|The question still to be resolved concerns the costs.',
        'Die im Bericht genannten Gründe überzeugen mich nicht.|The reasons cited in the report do not convince me.',
        'Die seit Jahren steigenden Mieten belasten viele Familien.|Rents that have been rising for years burden many families.',
      ],
      [
        'Defending a conclusion',
        'Separate a premise, an objection and a conclusion.',
        'Vorausgesetzt, die Angaben stimmen, ist der Plan machbar.|Assuming the information is accurate, the plan is feasible.',
        'Dem ließe sich entgegenhalten, dass Zeit fehlt.|One could object that time is lacking.',
        'Das schließt eine andere Erklärung keineswegs aus.|That by no means rules out another explanation.',
        'Alles in allem überwiegen die Vorteile.|All things considered, the advantages outweigh the disadvantages.',
      ],
    ],
  ],
]

export function addGerman(course) {
  course.focusStart = course.units.length
  for (const [name, lessons] of chapters) {
    course.sections.push({ name, total: lessons.length, start: course.units.length, focus: true })
    for (const [title, tip, ...rows] of lessons) {
      course.units.push([title, 'messages-square', tip])
      for (const row of rows) {
        const [word, hint] = row.split('|')
        course.items.push({ i: course.items.length, word, hint, source: 'DE', picture: '' })
      }
    }
  }
}

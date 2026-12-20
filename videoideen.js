/* LIVEdream Academy – Videoidee der Woche
   Jede Woche wählt der Creator Video-Typ UND Nische und bekommt genau eine Idee für diese Kombination.
   Aufbau: VI.w[typ] = Liste von Wochen-Formaten. Jedes Format: f = Titel, h = So geht's, k = Hook für alle (optional),
   i = { nische: [Idee, Hook (optional)] }. Die Woche zählt ab Montag, 14.12.2026 (Woche 0).
   Nachschub: monatlich am 20. werden neue Formate hinten angehängt (geplante Aufgabe). Nie Alkohol, Rauchen, Glücksspiel.
   Musik: nur Songs aus der Commercial Music Library von TikTok oder eigener Ton, nie Trends, die vom Sound leben (Zofy 14.12.). */
window.LDA_VI = { start:"2026-12-14",
  tipp:"Poste die Idee mehrmals in Varianten: mit anderem Hook, kürzer und länger, aus anderer Perspektive. Schau nach 2 bis 3 Tagen, welche Version am besten lief.",
  typen:[
    ["erzaehler","Erzähler"],["sketch","Sketch-Macher"],["erklaerer","Erklärer"],["remix","Trend-Remixer"],
    ["verwandler","Verwandler"],["filmer","Alltags-Filmer"],["reagierer","Reagierer"],["unsichtbar","Unsichtbarer"],
    ["werbe","Werbe-Profi"],["ki","KI-Künstler"],["clipper","Live-Clipper"],["selbstversuch","Selbstversuch-Macher"],
    ["interviewer","Interviewer"],["performer","Performer"],["mutmacher","Mutmacher"],["aesthet","Ästhet"]],
  nischen:[["alltag","Alltag & Familie"],["humor","Humor"],["beauty","Beauty & Style"],["kreativ","Kreativ"],["gaming","Gaming & Technik"],
    ["wissen","Motivation & Wissen"],["fitness","Fitness & Gesundheit"],["liebe","Liebe & Beziehungen"],["tiere","Tiere"],["reisen","Reisen & Abenteuer"]],
  w:{} };
(()=>{ const W=window.LDA_VI.w;
W.sketch=[
{ f:"Du spielst beide Seiten eines Streits", h:"Du spielst zwei Rollen, schneidest hin und her, Kleidung oder Blickrichtung wechseln.", i:{
  alltag:["Du als Mama und du als Teenie: Wer bringt den Müll raus?","Wer bei euch auch so diskutiert, ist nicht allein."],
  humor:["Du und dein Wecker verhandeln um 5 Minuten.","Ich verhandle jeden Morgen mit einem Gerät. Und verliere."],
  beauty:["Du und dein Spiegelbild streiten übers Outfit.","Mein Spiegelbild hat heute andere Pläne."],
  kreativ:["Du und deine innere Kritikerin beim Malen, Singen oder Kochen.","Die Stimme in meinem Kopf hat wieder Meinungen."],
  gaming:["Du und dein Handy bei 1 % Akku.","1 % und er will noch diskutieren."],
  wissen:["Du und deine Ausreden: Fängst du heute an?","Meine Ausreden haben heute verloren."],
  fitness:["Du und dein Sofa vor dem Training.","Mein Sofa kämpft mit allen Mitteln."],
  liebe:["„Wo wollen wir essen?“ – „Egal.“ – „Da?“ – „Nein, nicht da.“","Es ist egal. Aber nicht DA."],
  tiere:["Du und dein Haustier: Wem gehört das Sofa?","Ich zahle die Miete. Er sieht das anders."],
  reisen:["Du als Planerin und du als Spontan-Typ packen einen Koffer.","Wir verreisen zu zweit. Also ich und ich."] }},
{ f:"POV aus Sicht eines Gegenstands", h:"Du spielst einen Gegenstand mit Gefühlen. Text-Hook „POV: Du bist …“ oben.", i:{
  alltag:["Die Kaffeemaschine am Montagmorgen.","POV: Alle brauchen dich, keiner bedankt sich."],
  humor:["Die Gruppenchat-Nachricht um 3 Uhr nachts.","POV: Du weckst 14 Leute und es ist ein Sticker."],
  beauty:["Der Lippenstift ganz unten in der Tasche.","POV: Sie sucht dich seit 10 Minuten."],
  kreativ:["Das leere Blatt.","POV: Sie starrt dich jetzt seit einer Stunde an."],
  gaming:["Der Controller nach einer Niederlage.","POV: Du warst es nicht. Wirklich nicht."],
  wissen:["Die To-do-Liste, die seit Wochen ignoriert wird.","POV: Du bist Punkt 1. Seit März."],
  fitness:["Die Hantel, die jetzt Kleiderständer ist.","POV: Du hattest große Pläne."],
  liebe:["Das Handy, wenn „Wir müssen reden“ kommt.","POV: Du zeigst diese Nachricht an."],
  tiere:["Das Leckerli-Glas, wenn es aufgeht.","POV: Du bist der wichtigste Gegenstand im Haus."],
  reisen:["Der Koffer, der 1 Kilo zu schwer ist.","POV: Gleich wird an dir rumgezerrt."] }},
{ f:"3 Typen von …", h:"Du spielst drei Typen nacheinander, jeder mit Erkennungszeichen (Brille, Mütze, Stimme). Am Ende: „Welcher bist du?“", k:"Schreib in die Kommentare, welcher du bist.", i:{
  alltag:["3 Typen beim Familienessen."], humor:["3 Typen im Wartezimmer."], beauty:["3 Typen beim Friseur."],
  kreativ:["3 Typen, wenn sie ein Geschenk selber machen."], gaming:["3 Typen im Team-Sprachchat."],
  wissen:["3 Typen am 1. Januar mit Vorsätzen."], fitness:["3 Typen im Fitnessstudio."], liebe:["3 Typen beim ersten Date."],
  tiere:["3 Typen von Tierbesitzern beim Tierarzt."], reisen:["3 Typen am Flughafen."] }},
{ f:"Erwartung gegen Wirklichkeit", h:"Erst die schöne Vorstellung, harter Schnitt, dann die Wahrheit. Gleiche Kameraposition für beide Teile.", k:"Erwartung. Und dann das hier.", i:{
  alltag:["Sonntag ausschlafen gegen 7 Uhr Bohrmaschine beim Nachbarn."], humor:["„Nur kurz einkaufen“ gegen 80 € und kein Brot."],
  beauty:["Der Look aus dem Tutorial gegen dein Ergebnis."], kreativ:["Die Pinterest-Idee gegen dein Bastelergebnis."],
  gaming:["„Nur noch eine Runde“ gegen 3 Uhr nachts."], wissen:["Dein Plan am Montag gegen dein Freitag."],
  fitness:["Das erste Training im Kopf gegen den Muskelkater am Tag danach."], liebe:["Das romantische Abendessen gegen das, was wirklich passiert."],
  tiere:["Der Hund aus der Werbung gegen deinen Hund beim Spaziergang."], reisen:["Die Hotelfotos gegen die Ankunft."] }}
];
W.erzaehler=[
{ f:"Storytime mit Cliffhanger am Anfang", h:"Fang mit dem spannendsten Satz der Geschichte an, erzähl dann von vorne. Direkt in die Kamera, nah, ruhig.", i:{
  alltag:["Der Tag, an dem du dich aus der eigenen Wohnung ausgesperrt hast.","Ich stand 3 Stunden im Bademantel vor meiner Tür."],
  humor:["Die peinlichste Verwechslung, die dir je passiert ist.","Ich habe einem Fremden zugewinkt. Und es wurde schlimmer."],
  beauty:["Der Friseurbesuch, der komplett anders ausging als geplant.","Ich wollte nur die Spitzen schneiden lassen."],
  kreativ:["Das erste Mal, als jemand etwas von dir gekauft oder gelobt hat.","Ein fremder Mensch hat mir etwas gesagt, das ich nie vergesse."],
  gaming:["Das Spiel, bei dem du am längsten festhingst.","Ich habe 3 Wochen an einer Stelle verbracht."],
  wissen:["Der Moment, in dem du etwas Wichtiges kapiert hast.","Ein Satz hat mein ganzes Jahr verändert."],
  fitness:["Dein peinlichster Moment im Training.","Das ganze Studio hat es gesehen."],
  liebe:["Das schrägste Date, das du je hattest.","Nach 10 Minuten wusste ich: Das wird eine Geschichte."],
  tiere:["Der Tag, an dem dein Tier etwas angestellt hat.","Ich komme nach Hause und sehe DAS."],
  reisen:["Die Reise, bei der alles schiefging.","Wir standen um Mitternacht an einem Bahnhof, den es nicht gab."] }},
{ f:"Eine Geschichte in 3 Teilen", h:"Teil 1 endet an der spannendsten Stelle. Schreib „Teil 2?“ ins Video und lade Teil 2 erst, wenn Kommentare kommen.", k:"Teil 1. Du willst wissen, wie es ausgeht.", i:{
  alltag:["Die größte Überraschung, die deine Familie dir je gemacht hat."], humor:["Die Geschichte, die deine Freunde immer wieder hören wollen."],
  beauty:["Wie dein Stil sich von früher bis heute verändert hat, mit dem schlimmsten Outfit in Teil 2."],
  kreativ:["Wie dein erstes großes Projekt entstanden ist, vom Fehlstart bis zum Ergebnis."],
  gaming:["Dein spannendstes Spiel oder Turnier, Runde für Runde."], wissen:["Wie du eine schwere Phase geschafft hast, ehrlich erzählt."],
  fitness:["Wie du angefangen hast und was dich fast hätte aufhören lassen."], liebe:["Wie ihr euch kennengelernt habt, mit dem Zufall in Teil 2."],
  tiere:["Wie dein Tier zu dir gekommen ist."], reisen:["Die Reise, die anders lief als geplant, Tag für Tag."] }},
{ f:"Dinge, die keiner über … weiß", h:"Du erzählst 3 überraschende Dinge über deinen Alltag oder deine Welt. Die beste Info kommt zuletzt.", i:{
  alltag:["3 Dinge, die keiner über das Leben als großes oder kleines Geschwisterkind weiß.","Nummer 3 versteht nur, wer Geschwister hat."],
  humor:["3 Dinge, die keiner über dich weiß, und eins davon ist gelogen.","Eins davon ist gelogen. Welches?"],
  beauty:["3 Dinge, die keiner über deine Morgenroutine weiß.","Nummer 2 hätte ich nicht verraten sollen."],
  kreativ:["3 Dinge, die keiner darüber weiß, wie lange so ein Werk wirklich dauert.","Die Zahl bei Nummer 3 schockiert jeden."],
  gaming:["3 Dinge, die keiner über dein Lieblingsspiel weiß.","Nummer 3 wissen nicht mal Profis."],
  wissen:["3 Dinge, die du gern mit 16 gewusst hättest.","Nummer 1 hätte mir viel erspart."],
  fitness:["3 Dinge, die keiner übers Anfangen erzählt.","Das sagt dir im Studio niemand."],
  liebe:["3 Dinge, die man erst in einer langen Beziehung lernt.","Nummer 3 lernt man auf die harte Tour."],
  tiere:["3 Dinge, die keiner über das Leben mit deinem Tier weiß.","Nummer 2 erklärt so einiges."],
  reisen:["3 Dinge, die dir kein Reiseführer über deinen Lieblingsort sagt.","Nummer 3 steht in keinem Prospekt."] }},
{ f:"Damals gegen heute", h:"Ein altes Foto oder ein Gegenstand von früher in die Kamera halten und erzählen, was seitdem passiert ist.", k:"Wenn mir das damals jemand gesagt hätte …", i:{
  alltag:["Ein Kinderfoto und was dein jüngeres Ich zu deinem Leben heute sagen würde."], humor:["Dein erstes Handy oder Social-Media-Profil und was du damals gepostet hast."],
  beauty:["Dein Schulfoto und der Look, den du damals cool fandest."], kreativ:["Dein erstes Werk neben deinem neuesten."],
  gaming:["Deine erste Konsole oder dein erstes Spiel und was es mit dir gemacht hat."], wissen:["Dein Ich vor 5 Jahren und die wichtigste Sache, die sich geändert hat."],
  fitness:["Ein Foto vom Anfang und was du seitdem über deinen Körper gelernt hast."], liebe:["Euer erstes gemeinsames Foto und was ihr heute anders macht."],
  tiere:["Dein Tier als Baby und heute."], reisen:["Dein erster Urlaub als Kind und wohin es dich heute zieht."] }}
];
W.erklaerer=[
{ f:"In 30 Sekunden erklärt", h:"Eine Frage oben einblenden, in 30 Sekunden klar beantworten. Am Ende eine Mini-Zusammenfassung in einem Satz.", i:{
  alltag:["Wie du in 30 Sekunden ein Zimmer ordentlich wirken lässt.","Besuch kommt in 5 Minuten? Das hier."],
  humor:["Warum man immer an der langsamsten Kasse steht, ernst erklärt.","Ich habe es wissenschaftlich untersucht. Fast."],
  beauty:["Welche Farben zu welchem Hautton passen.","Darum sieht dieses Oberteil an dir anders aus."],
  kreativ:["Der einfachste Trick, damit Zeichnungen oder Fotos lebendiger wirken.","Ein Trick, und es sieht doppelt so gut aus."],
  gaming:["Was FPS bedeutet und warum alle darüber reden.","Wenn du das nicht weißt, lies hier."],
  wissen:["Die 2-Minuten-Regel gegen Aufschieben.","Diese Regel hat mein Aufschieben beendet."],
  fitness:["Warum Muskelkater kommt und was wirklich hilft.","Das, was du gegen Muskelkater machst, ist vielleicht falsch."],
  liebe:["Die 5 Arten, wie Menschen Zuneigung zeigen.","Darum fühlt sich dein Partner vielleicht nicht geliebt."],
  tiere:["Was es bedeutet, wenn dein Tier dies oder jenes macht.","Wenn dein Tier DAS macht, will es dir was sagen."],
  reisen:["Wie du einen Koffer packst, damit alles reinpasst.","Mit diesem Trick passt alles rein."] }},
{ f:"Mythos oder Wahrheit?", h:"Du sagst einen bekannten Satz, die Zuschauer raten in Gedanken mit, dann löst du auf. Text oben: „Mythos oder Wahrheit?“", k:"Mythos oder Wahrheit? Rate mit.", i:{
  alltag:["„Man soll nach dem Essen 30 Minuten nicht schwimmen.“"], humor:["„Wer lacht, lebt länger.“"], beauty:["„Häufig schneiden lässt die Haare schneller wachsen.“"],
  kreativ:["„Kreativ ist man oder man ist es nicht.“"], gaming:["„Spielen macht dumm.“"], wissen:["„Wir nutzen nur 10 % unseres Gehirns.“"],
  fitness:["„Dehnen vor dem Sport verhindert Muskelkater.“"], liebe:["„Gegensätze ziehen sich an.“"], tiere:["„Katzen landen immer auf den Füßen.“"],
  reisen:["„Im Flugzeug schmeckt Essen anders.“"] }},
{ f:"Fehler, die fast alle machen", h:"3 typische Fehler, je mit kurzem Bild, wie es falsch und wie es richtig aussieht.", k:"Fehler Nummer 2 macht fast jeder.", i:{
  alltag:["3 Fehler beim Wäsche waschen."], humor:["3 Fehler, die jeder im Gruppenchat macht."], beauty:["3 Fehler beim Make-up oder Styling für Fotos."],
  kreativ:["3 Fehler, die Anfänger bei deinem Hobby machen."], gaming:["3 Fehler, die Neue in deinem Lieblingsspiel machen."],
  wissen:["3 Fehler beim Lernen für eine Prüfung."], fitness:["3 Fehler, die Anfänger beim Training machen."], liebe:["3 Fehler beim Streiten."],
  tiere:["3 Fehler, die neue Tierbesitzer machen."], reisen:["3 Fehler bei der Urlaubsplanung."] }},
{ f:"Erklär es wie einem Kind", h:"Du erklärst etwas Kompliziertes so einfach, als würdest du es einem 8-Jährigen sagen. Mit Gegenständen vom Tisch als Hilfe.", k:"So einfach hat dir das noch keiner erklärt.", i:{
  alltag:["Wie eine Steuererklärung funktioniert."], humor:["Warum Witze lustig sind, mit einem Witz als Beispiel."], beauty:["Was Hautpflege eigentlich macht."],
  kreativ:["Was gute Komposition in einem Bild ist."], gaming:["Wie das Internet ein Spiel zu dir bringt."], wissen:["Wie Zinsen funktionieren."],
  fitness:["Was beim Muskelaufbau im Körper passiert."], liebe:["Warum man verliebt ist, also was im Kopf passiert."], tiere:["Warum Hunde schnüffeln."],
  reisen:["Warum es Zeitzonen gibt."] }}
];
W.remix=[
{ f:"Ein aktuelles Format mit deiner Nische", h:"Nimm ein Format, das gerade überall läuft, und dreh es auf dein Thema. Nur Sounds mit „Approved for business use“ oder deinen eigenen Ton nutzen.", k:"Ich musste das auf meine Art machen.", i:{
  alltag:["Ein laufendes Format in deinem Familienalltag."], humor:["Ein laufendes Format, aber am Ende kommt ein Twist."], beauty:["Ein laufendes Format mit drei Looks hintereinander."],
  kreativ:["Ein laufendes Format, nachgebaut mit deinem Material."], gaming:["Ein laufendes Format in einem Spiel nachgestellt."], wissen:["Ein laufendes Format mit einem nützlichen Tipp drin."],
  fitness:["Ein laufendes Format als Mini-Workout."], liebe:["Ein laufendes Format als Paar oder über Dating."], tiere:["Ein laufendes Format mit deinem Tier als Star."],
  reisen:["Ein laufendes Format an einem schönen Ort."] }},
{ f:"Der Trend, aber falsch verstanden", h:"Du machst einen bekannten Trend absichtlich komplett falsch und ernst. Der Witz ist, dass du es nicht merkst.", k:"Ich glaube, ich habe den Trend verstanden.", i:{
  alltag:["Ein Aufräum-Trend, bei dem du alles nur woanders hinschiebst."], humor:["Ein Tanz-Format, bei dem du nur die Hände bewegst."], beauty:["Ein Verwandlungs-Format, bei dem du nur die Socken wechselst."],
  kreativ:["Ein Kunst-Format mit Kartoffeln statt Farbe."], gaming:["Ein Gaming-Format, nur mit einem Brettspiel."], wissen:["Ein Lern-Format, bei dem du alles falsch erklärst."],
  fitness:["Ein Workout-Format im Liegen."], liebe:["Ein Pärchen-Format mit deinem Kissen."], tiere:["Ein Tier-Format, bei dem du das Tier spielst."],
  reisen:["Ein Reise-Format auf dem Balkon."] }},
{ f:"Format-Duett", h:"Nutze „Duett“ oder „Stitch“ auf ein Video, das gerade viel geteilt wird, und gib deine Antwort aus deiner Nische. Das Originalvideo muss das erlauben.", k:"Ich muss dazu was sagen.", i:{
  alltag:["Antwort auf ein Video über Familienchaos mit deiner Version."], humor:["Antwort auf ein lustiges Video mit deiner Fortsetzung."], beauty:["Antwort auf ein Styling-Video mit deinem Ergebnis."],
  kreativ:["Antwort auf ein Kunstvideo mit deiner Version."], gaming:["Antwort auf ein Gaming-Clip mit deiner Reaktion als Profi."], wissen:["Antwort auf einen Tipp mit deiner Ergänzung."],
  fitness:["Antwort auf eine Fitness-Challenge, die du mitmachst."], liebe:["Antwort auf eine Beziehungsfrage mit deiner Meinung."], tiere:["Antwort auf ein Tiervideo mit deinem Tier."],
  reisen:["Antwort auf ein Reisevideo mit deinem Geheimtipp."] }},
{ f:"Die 3 Phasen von …", h:"Ein beliebtes Format: Phase 1, Phase 2, Phase 3, jede mit eigenem Schnitt. Die letzte Phase ist die lustigste oder ehrlichste.", k:"Welche Phase bist du gerade?", i:{
  alltag:["Die 3 Phasen vom Wochenende."], humor:["Die 3 Phasen, wenn jemand deinen Namen falsch schreibt."], beauty:["Die 3 Phasen beim Haare färben."],
  kreativ:["Die 3 Phasen bei jedem Projekt."], gaming:["Die 3 Phasen nach einem neuen Spiel."], wissen:["Die 3 Phasen beim Lernen."],
  fitness:["Die 3 Phasen beim ersten Lauf."], liebe:["Die 3 Phasen nach dem ersten Date."], tiere:["Die 3 Phasen, wenn du nach Hause kommst."],
  reisen:["Die 3 Phasen vor dem Urlaub."] }}
];
W.verwandler=[
{ f:"Vorher, Schnitt, nachher", h:"Gleiche Kameraposition, erst der Ausgangszustand, dann ein Übergang (Hand vor die Kamera, Drehung, Fingerschnipsen) und das Ergebnis.", i:{
  alltag:["Das Chaos-Zimmer, Fingerschnipsen, alles ordentlich.","Ich habe 2 Stunden für diese 2 Sekunden gebraucht."],
  humor:["Du gehst „kurz duschen“ und kommst als ganz anderer Mensch raus.","Ich war nur 10 Minuten im Bad."],
  beauty:["Ungeschminkt und im Schlafanzug zu deinem Lieblings-Look.","Warte auf den Schnitt."],
  kreativ:["Leeres Blatt oder rohe Zutaten zum fertigen Werk.","Von nichts zu DAS in einem Schnitt."],
  gaming:["Dein alter Schreibtisch zu deinem Gaming-Platz.","Mein Setup vorher. Und jetzt."],
  wissen:["Dein Planer am Montag leer, am Sonntag voll abgehakt.","So sieht eine gute Woche aus."],
  fitness:["Erschöpft auf dem Boden, Schnitt, mitten in der Übung.","Der Moment, in dem du nicht aufgibst."],
  liebe:["Jogginghose-Abend zu Date-Abend.","Er hat gesagt: „Mach dich nicht extra schick.“"],
  tiere:["Dein Tier vor und nach dem Baden oder Kämmen.","Es hat mir das nie verziehen."],
  reisen:["Dein Koffer voller Chaos zu perfekt gepackt.","Alles passt rein. Wirklich alles."] }},
{ f:"Eine Sache, 5 Arten", h:"Du zeigst denselben Ausgangspunkt fünfmal anders. Jede Version kurz, mit Zahl oben eingeblendet.", k:"Welche Nummer nimmst du?", i:{
  alltag:["Ein Frühstück, 5 Varianten."], humor:["Ein Satz, 5 Arten ihn zu sagen."], beauty:["Ein Basis-Outfit, 5 Looks."], kreativ:["Ein Motiv, 5 Stile."],
  gaming:["Eine Figur, 5 Looks im Spiel."], wissen:["Ein Ziel, 5 Wege es anzugehen."], fitness:["Eine Übung, 5 Schwierigkeitsstufen."],
  liebe:["Ein Date-Abend, 5 Ideen je nach Budget."], tiere:["Ein Spielzeug, 5 Arten wie dein Tier damit spielt."], reisen:["Eine Stadt, 5 Arten sie zu erleben."] }},
{ f:"Mit wenig Geld zu viel Wirkung", h:"Zeig eine Verwandlung, die wenig kostet. Preis oben einblenden, Ergebnis am Schluss groß.", k:"Das hat weniger als 10 € gekostet.", i:{
  alltag:["Eine Ecke in deiner Wohnung neu gestalten."], humor:["Du verwandelst dich mit Dingen aus der Küche in eine bekannte Filmfigur."], beauty:["Ein altes Kleidungsstück neu stylen."],
  kreativ:["Aus Müll etwas Schönes basteln."], gaming:["Deinen Platz mit einer Lichterkette und Pappe aufwerten."], wissen:["Deinen Arbeitsplatz für mehr Fokus umbauen."],
  fitness:["Ein Heim-Training mit Dingen aus der Wohnung."], liebe:["Ein romantischer Abend zu Hause für wenig Geld."], tiere:["Ein Spielzeug für dein Tier selber bauen."],
  reisen:["Ein Ausflug in deiner Nähe, der sich wie Urlaub anfühlt."] }},
{ f:"Zeitraffer-Verwandlung", h:"Handy fest hinstellen, Zeitraffer aufnehmen, am Ende auf normales Tempo schalten und das Ergebnis zeigen.", k:"Bleib bis zum Ende.", i:{
  alltag:["Der komplette Wochenputz."], humor:["Du versuchst, ein Möbelstück ohne Anleitung aufzubauen."], beauty:["Haare oder Make-up von Anfang bis Ende."],
  kreativ:["Ein Bild, ein Kuchen oder eine Bastelei entsteht."], gaming:["Du baust etwas Großes in einem Bau-Spiel."], wissen:["Ein ganzer Lerntag im Zeitraffer."],
  fitness:["Ein ganzes Training im Zeitraffer."], liebe:["Ihr kocht zusammen ein Essen."], tiere:["Ein Nachmittag mit deinem Tier."], reisen:["Ein Tag unterwegs von morgens bis abends."] }}
];
W.filmer=[
{ f:"Ein Tag mit mir", h:"Kurze Clips über den ganzen Tag, je 1 bis 2 Sekunden, dazu leise deine Stimme oder Texte. Ehrlich, nicht perfekt.", i:{
  alltag:["Ein ganz normaler Dienstag mit Familie.","Niemand fragt, wie ein normaler Dienstag aussieht. Hier ist meiner."],
  humor:["Ein Tag, an dem einfach alles schiefgeht.","Heute war so ein Tag."],
  beauty:["Ein Tag, an dem du dich fertig machst für etwas Besonderes.","Komm mit, ich mach mich fertig."],
  kreativ:["Ein Tag, an dem du an einem Projekt arbeitest.","So entsteht das, was du später siehst."],
  gaming:["Ein Tag mit Zocken, Alltag und Live.","So sieht mein Tag wirklich aus."],
  wissen:["Ein produktiver Tag, ehrlich mit Pausen.","Produktiv heißt nicht perfekt."],
  fitness:["Ein Tag mit Training und Essen.","Das esse und mache ich an einem Trainingstag."],
  liebe:["Ein Sonntag als Paar.","Unser Sonntag in 30 Sekunden."],
  tiere:["Ein Tag aus Sicht deines Tieres.","Ich filme den Tag, wie mein Tier ihn erlebt."],
  reisen:["Ein Tag an einem neuen Ort.","Komm mit auf einen Tag hier."] }},
{ f:"Was ich heute erledigt habe", h:"Eine Liste oben, jeder Punkt wird mit einem kurzen Clip abgehakt. Gut für ruhige Videos.", k:"Kleine Schritte zählen auch.", i:{
  alltag:["Haushalt, Einkauf, Kinder abholen."], humor:["Deine Liste, auf der nur Quatsch steht, und du hakst alles stolz ab."], beauty:["Deine Pflege-Routine am Abend."],
  kreativ:["Die Schritte eines Projekts an einem Tag."], gaming:["Deine Ziele im Spiel heute."], wissen:["Deine 3 wichtigsten Aufgaben des Tages."],
  fitness:["Training, Wasser trinken, Schritte."], liebe:["Kleine Dinge, die du heute für jemanden gemacht hast."], tiere:["Alles, was du heute für dein Tier gemacht hast."],
  reisen:["Was du heute an einem neuen Ort gesehen hast."] }},
{ f:"Komm mit zu …", h:"Du nimmst die Zuschauer mit an einen Ort. Kamera vorneweg, kurze Sätze, ein Highlight am Ende.", k:"Komm mit.", i:{
  alltag:["Zum Wocheneinkauf."], humor:["Zu einem Termin, auf den du überhaupt keine Lust hast."], beauty:["Zum Friseur oder zur Nagelpflege."],
  kreativ:["In einen Bastelladen, Musikladen oder auf den Markt."], gaming:["Auf eine Messe, in einen Laden oder zu einem Freund zum Zocken."], wissen:["In die Bibliothek oder an deinen Lernplatz."],
  fitness:["Ins Studio oder zur Laufrunde."], liebe:["Zu einem kleinen Date."], tiere:["Zum Spaziergang oder in den Tierladen."], reisen:["An deinen Lieblingsort in deiner Stadt."] }},
{ f:"Ehrlich: so sieht es wirklich aus", h:"Erst die schöne Version wie auf Social Media, dann die echte. Sympathisch und ehrlich, nicht jammern.", k:"Social Media gegen mein echtes Leben.", i:{
  alltag:["Dein Frühstück fürs Foto gegen dein echtes Frühstück."], humor:["Dein Arbeitsplatz im Video gegen das, was außerhalb des Bildes ist."], beauty:["Deine Haare im Video gegen nach dem Aufstehen."],
  kreativ:["Dein fertiges Werk gegen den Tisch danach."], gaming:["Dein Setup im Bild gegen das Kabelchaos dahinter."], wissen:["Dein „produktiver Morgen“ gegen die Wahrheit."],
  fitness:["Das Foto nach dem Training gegen wie du dich wirklich fühlst."], liebe:["Euer Pärchenfoto gegen die 20 Versuche davor."], tiere:["Dein Tier auf dem Foto gegen 2 Sekunden später."],
  reisen:["Das Urlaubsfoto gegen die Schlange daneben."] }}
];
W.reagierer=[
{ f:"Reaktion auf Kommentare", h:"Nimm einen echten Kommentar unter deinen Videos und antworte als Video. Den Kommentar oben anzeigen lassen (Funktion „Mit Video antworten“).", k:"Jemand hat mich das gefragt.", i:{
  alltag:["Eine Frage zu deinem Familienleben."], humor:["Den lustigsten Kommentar, den du je bekommen hast."], beauty:["Eine Frage zu deinem Look oder Produkt."],
  kreativ:["Jemand will wissen, wie du etwas gemacht hast."], gaming:["Jemand behauptet, er ist besser als du."], wissen:["Eine Frage, die du ausführlich beantworten kannst."],
  fitness:["Eine Frage zu deinem Training."], liebe:["Eine Beziehungsfrage aus den Kommentaren."], tiere:["Eine Frage zu deinem Tier."], reisen:["Jemand fragt nach deinem Lieblingsort."] }},
{ f:"Ich bewerte …", h:"Du bewertest Dinge auf einer Skala von 1 bis 10, mit Zahl groß im Bild. Ehrlich und mit kurzem Grund.", k:"Ehrliche Bewertung. Bitte nicht böse sein.", i:{
  alltag:["Haushaltstricks aus dem Internet."], humor:["Die schlimmsten Ausreden, die du kennst."], beauty:["Beauty-Tricks, die gerade überall gezeigt werden."],
  kreativ:["Bastel-Ideen, die du nachmachst."], gaming:["Die Spiele, die du dieses Jahr gespielt hast."], wissen:["Tipps für mehr Produktivität."],
  fitness:["Übungen, die gerade jeder macht."], liebe:["Anmachsprüche."], tiere:["Tier-Spielzeug, das du getestet hast."], reisen:["Orte, an denen du schon warst."] }},
{ f:"Erste Reaktion, ungeschnitten", h:"Du probierst oder siehst etwas zum ersten Mal, Kamera läuft. Die echte Reaktion zählt, nicht spielen.", k:"Meine ehrliche erste Reaktion.", i:{
  alltag:["Ein Gericht, das deine Familie gekocht hat."], humor:["Ein Rätsel oder Zungenbrecher, den du nicht schaffst."], beauty:["Ein neues Produkt zum ersten Mal ausprobiert."],
  kreativ:["Dein altes Werk von vor Jahren wiederentdeckt."], gaming:["Ein neues Spiel in den ersten Minuten."], wissen:["Ein Fakt, den du noch nicht kanntest."],
  fitness:["Eine neue Übung zum ersten Mal."], liebe:["Dein Partner liest dir eure ersten Nachrichten vor."], tiere:["Dein Tier sieht etwas Neues zum ersten Mal."], reisen:["Der erste Blick auf einen neuen Ort."] }},
{ f:"Reaktion auf dein altes Ich", h:"Spiel ein altes Video oder Foto von dir ab und reagiere darauf. Bild-in-Bild oder geteilter Bildschirm.", k:"Ich muss mir das jetzt ansehen.", i:{
  alltag:["Ein Familienvideo von früher."], humor:["Dein erstes peinliches Video."], beauty:["Ein Look, den du früher getragen hast."], kreativ:["Dein erstes Werk."],
  gaming:["Ein alter Gaming-Clip von dir."], wissen:["Was du früher über etwas gedacht hast."], fitness:["Dein erstes Training-Video."], liebe:["Eure ersten gemeinsamen Fotos."],
  tiere:["Dein Tier ganz am Anfang."], reisen:["Ein altes Urlaubsvideo."] }}
];
W.unsichtbar=[
{ f:"Nur Hände im Bild", h:"Kamera von oben, nur deine Hände. Text erzählt, was passiert. Ruhiger, sauberer Hintergrund.", i:{
  alltag:["Ein Pausenbrot für die Familie vorbereiten.","Liebe, die man essen kann."],
  humor:["Deine Hände versuchen, eine Verpackung zu öffnen.","Das hier ist ein Krimi."],
  beauty:["Nägel lackieren oder Schmuck kombinieren.","Ruhe für deine Augen."],
  kreativ:["Etwas malen, kneten oder falten von Anfang bis Ende.","Schau einfach zu."],
  gaming:["Deine Hände am Controller in einer spannenden Stelle.","Meine Hände wissen mehr als ich."],
  wissen:["Eine Mindmap oder Notizen von Hand schreiben.","So lerne ich in der Hälfte der Zeit."],
  fitness:["Einen gesunden Snack zubereiten.","3 Zutaten, 2 Minuten."],
  liebe:["Einen kleinen Brief schreiben und einpacken.","Für jemanden, der es verdient."],
  tiere:["Ein Leckerli für dein Tier vorbereiten, die Pfote kommt ins Bild.","Er wartet schon."],
  reisen:["Eine Karte mit Stiften für die nächste Reise markieren.","Hier geht es als Nächstes hin."] }},
{ f:"Text erzählt, Bild zeigt", h:"Du bist nicht zu sehen. Großer Text oben erzählt eine kurze Geschichte, darunter passende ruhige Aufnahmen.", k:"Lies bis zum Ende.", i:{
  alltag:["Was deine Oma dir beigebracht hat, dazu Bilder aus der Küche."], humor:["Eine absurde Geschichte aus deinem Alltag, dazu völlig normale Bilder."], beauty:["Was du gelernt hast, seit du dich so magst, wie du bist."],
  kreativ:["Warum du angefangen hast zu malen, kochen oder Musik zu machen."], gaming:["Das Spiel, das dich durch eine schwere Zeit gebracht hat."], wissen:["Ein Satz, der dir geholfen hat, mit ruhigen Naturbildern."],
  fitness:["Wie du angefangen hast, auf dich zu achten."], liebe:["Kleine Dinge, an denen man echte Liebe erkennt."], tiere:["Was dein Tier dir beigebracht hat."], reisen:["Ein Ort, der dich verändert hat."] }},
{ f:"Stimme ohne Gesicht: Fakten-Kette", h:"Nur deine Stimme, dazu Bilder oder Gegenstände. Jeder Fakt führt zum nächsten. Der letzte überrascht.", k:"Nummer 5 glaubt mir keiner.", i:{
  alltag:["5 Fakten über Dinge in deinem Badezimmer."], humor:["5 völlig nutzlose, aber lustige Fakten."], beauty:["5 Fakten über Haare."], kreativ:["5 Fakten über Farben."],
  gaming:["5 Fakten über ein bekanntes Spiel."], wissen:["5 Fakten über das Gehirn."], fitness:["5 Fakten über Schlaf."], liebe:["5 Fakten übers Verlieben."], tiere:["5 Fakten über dein Haustier-Tier."],
  reisen:["5 Fakten über ein Land, das du liebst."] }},
{ f:"Gegenstände spielen die Szene", h:"Du lässt Gegenstände eine kleine Geschichte spielen, deine Stimme spricht die Rollen. Kamera fest, Hände dürfen ins Bild.", k:"Meine Tassen haben heute Drama.", i:{
  alltag:["Zwei Tassen streiten, wer heute benutzt wird."], humor:["Die Socke sucht ihren Partner aus der Waschmaschine."], beauty:["Zwei Lippenstifte streiten, wer heute mit darf."],
  kreativ:["Die Stifte machen ein Casting für dein nächstes Bild."], gaming:["Zwei Spielfiguren diskutieren über dich."], wissen:["Der Wecker und das Handy streiten, wer schuld ist."],
  fitness:["Die Sportschuhe beschweren sich, dass sie nie raus dürfen."], liebe:["Zwei Zahnbürsten im Becher verlieben sich."], tiere:["Das Spielzeug deines Tieres hat Angst."],
  reisen:["Der Reisepass freut sich auf die nächste Reise."] }}
];
W.werbe=[
{ f:"Ein Produkt, das du wirklich nutzt", h:"Ehrlich, ohne Werbesprache: Was ist es, warum nutzt du es, wann hilft es dir. Wenn es ein Deal ist, als Werbung kennzeichnen.", k:"Das benutze ich wirklich jeden Tag.", i:{
  alltag:["Ein Küchenhelfer, der dir Zeit spart."], humor:["Ein völlig unnötiges Produkt, das du trotzdem liebst."], beauty:["Dein Lieblingsprodukt, das du immer nachkaufst."],
  kreativ:["Dein Lieblingswerkzeug für dein Hobby."], gaming:["Ein Zubehör, das dein Spielen besser gemacht hat."], wissen:["Eine App oder ein Planer, der dich organisiert."],
  fitness:["Dein Lieblings-Teil fürs Training."], liebe:["Ein kleines Geschenk, das immer gut ankommt."], tiere:["Ein Spielzeug, das dein Tier liebt."], reisen:["Ein Teil, das immer in deinen Koffer kommt."] }},
{ f:"3 Gründe in 20 Sekunden", h:"Drei schnelle Gründe, je mit einem Bild. Am Ende ein klarer Satz, für wen es ist.", k:"3 Gründe, warum ich das nie mehr hergebe.", i:{
  alltag:["Für ein Hausmittel oder einen Trick im Haushalt."], humor:["Für dein Lieblings-Snack, total übertrieben präsentiert."], beauty:["Für eine Pflege-Gewohnheit."],
  kreativ:["Für eine Technik, die du nutzt."], gaming:["Für ein Spiel, das du empfiehlst."], wissen:["Für eine Gewohnheit, die dir hilft."],
  fitness:["Für eine Übung, die du jedem empfiehlst."], liebe:["Für eine Paar-Gewohnheit, die eure Beziehung besser macht."], tiere:["Für eine Pflege-Routine fürs Tier."], reisen:["Für ein Reiseziel in deiner Nähe."] }},
{ f:"Werbespot, absichtlich übertrieben", h:"Du drehst einen Werbespot wie im Fernsehen für etwas ganz Normales. Dramatische Stimme, Nahaufnahmen.", k:"Endlich. Die Erfindung, auf die die Welt gewartet hat.", i:{
  alltag:["Ein ganz normaler Löffel."], humor:["Dein Sofa."], beauty:["Ein Haargummi."], kreativ:["Ein Bleistift."], gaming:["Dein Ladekabel."], wissen:["Ein Post-it."],
  fitness:["Eine Wasserflasche."], liebe:["Eine Umarmung."], tiere:["Ein Karton, den dein Tier liebt."], reisen:["Ein Nackenkissen."] }},
{ f:"Vorher-Problem, nachher-Lösung", h:"Zeig zuerst kurz ein Alltagsproblem, dann deine Lösung. Kein Verkaufston, eher wie ein Tipp unter Freunden.", k:"Das Problem kennst du. Die Lösung vielleicht noch nicht.", i:{
  alltag:["Kabelsalat auf dem Nachttisch."], humor:["Du findest nie die Fernbedienung."], beauty:["Haare, die nach einer Stunde platt sind."], kreativ:["Stifte, die immer verschwinden."],
  gaming:["Das Headset drückt nach einer Stunde."], wissen:["Du vergisst ständig Termine."], fitness:["Du hast nie Lust auf Training nach der Arbeit."], liebe:["Ihr wisst nie, was ihr abends machen sollt."],
  tiere:["Haare von deinem Tier überall."], reisen:["Alles ist im Koffer zerknittert."] }}
];
W.ki=[
{ f:"Was wäre, wenn …", h:"Mit einem KI-Bild oder KI-Video zeigst du eine verrückte Version deiner Welt. Du erzählst kurz dazu. Immer als KI kennzeichnen.", k:"Ich habe eine KI gefragt, wie das aussehen würde.", i:{
  alltag:["Deine Familie als Figuren in einem Märchen."], humor:["Du als Superheld mit einer völlig nutzlosen Kraft."], beauty:["Dein Look in 5 verschiedenen Jahrzehnten."],
  kreativ:["Dein gemaltes Bild als KI-Animation zum Leben erweckt."], gaming:["Du als Figur in deinem Lieblingsspiel."], wissen:["Deine Stadt in 100 Jahren."],
  fitness:["Du nach 10 Jahren Training, übertrieben dargestellt."], liebe:["Ihr als Paar in einem alten Film."], tiere:["Dein Tier als Mensch."], reisen:["Dein Traumziel, wie die KI es sich vorstellt, neben dem echten Foto."] }},
{ f:"KI-Geschichte in 4 Bildern", h:"Vier KI-Bilder erzählen eine kleine Geschichte. Du sprichst sie ein. Ende offen lassen und fragen, wie es weitergeht.", k:"Wie geht die Geschichte weiter?", i:{
  alltag:["Ein Familienausflug, der magisch wird."], humor:["Eine Katze, die Chefin in einem Büro ist."], beauty:["Eine Modenschau auf dem Mond."], kreativ:["Ein Pinsel, der alles lebendig macht."],
  gaming:["Ein Spieler, der in sein Spiel gezogen wird."], wissen:["Ein Kind, das einen Weg zu seinem Traum findet."], fitness:["Ein Faultier, das einen Marathon läuft."],
  liebe:["Zwei Menschen, die sich immer knapp verpassen."], tiere:["Dein Tier auf einer großen Abenteuerreise."], reisen:["Ein Koffer, der allein um die Welt reist."] }},
{ f:"Echt oder KI?", h:"Zeig 4 Bilder oder Clips, die Zuschauer raten, was echt ist. Auflösung am Ende.", k:"Echt oder KI? Nur wenige schaffen alle 4.", i:{
  alltag:["Fotos aus deiner Wohnung."], humor:["Absurde Situationen, von denen eine echt ist."], beauty:["Looks, von denen zwei KI sind."], kreativ:["Deine Werke gegen KI-Werke."],
  gaming:["Spielszenen gegen KI-Bilder."], wissen:["Berühmte Orte, echt oder erfunden."], fitness:["Trainingsbilder, echt oder KI."], liebe:["Pärchenfotos, echt oder KI."],
  tiere:["Tierbilder, eins davon ist dein Tier."], reisen:["Urlaubsfotos, echt oder KI."] }},
{ f:"KI erklärt mein Leben", h:"Du lässt eine KI eine Frage zu deinem Alltag beantworten und reagierst darauf. Ehrlich, ob sie recht hat.", k:"Die KI kennt mich besser als ich.", i:{
  alltag:["Die KI plant deinen Familien-Sonntag."], humor:["Die KI schreibt einen Witz über dich."], beauty:["Die KI wählt dein Outfit."], kreativ:["Die KI gibt dir eine Bastel- oder Malaufgabe."],
  gaming:["Die KI schlägt dir ein Spiel vor."], wissen:["Die KI macht dir einen Lernplan."], fitness:["Die KI erstellt dir ein Mini-Training."], liebe:["Die KI plant ein Date."],
  tiere:["Die KI erklärt, was dein Tier denkt."], reisen:["Die KI plant einen Tagesausflug."] }}
];
W.clipper=[
{ f:"Der beste Moment aus deinem Live", h:"Schneide die lustigste oder schönste Stelle aus deinem letzten Live, 10 bis 20 Sekunden. Oben ein Satz, was passiert ist. Am Ende: wann du wieder live bist.", i:{
  alltag:["Ein Moment, in dem jemand aus deiner Familie ins Live geplatzt ist.","Mitten im Live ging die Tür auf."],
  humor:["Der Moment, in dem du dich nicht mehr halten konntest vor Lachen.","Ich konnte nicht mehr."],
  beauty:["Die Reaktion des Chats auf deinen Look.","Der Chat hat entschieden."],
  kreativ:["Der Moment, in dem dein Werk im Live fertig wurde.","Live entstanden, live fertig."],
  gaming:["Dein bester Spielzug im Live.","Der Chat ist ausgerastet."],
  wissen:["Eine Frage aus dem Chat, die alle interessiert hat.","Diese Frage kam gestern im Live."],
  fitness:["Die letzte Wiederholung, bei der der Chat angefeuert hat.","Ohne den Chat hätte ich aufgegeben."],
  liebe:["Eine süße Chat-Geschichte über Liebe.","Jemand im Live hat DAS erzählt."],
  tiere:["Dein Tier hat das Live übernommen.","Mein Tier wollte auch live sein."],
  reisen:["Ein schöner Ausblick im Live unterwegs.","Live von hier."] }},
{ f:"Der Chat hat entschieden", h:"Zeig im Clip, wie der Chat abstimmt und du es dann wirklich machst. Kein Glücksrad, nur Abstimmung im Chat.", k:"Mein Chat hat entschieden. Ich musste.", i:{
  alltag:["Der Chat entscheidet, was es zum Abendessen gibt."], humor:["Der Chat entscheidet, mit welchem Akzent du sprichst."], beauty:["Der Chat entscheidet über deine Frisur."],
  kreativ:["Der Chat entscheidet, was du malst oder kochst."], gaming:["Der Chat entscheidet über deine Figur."], wissen:["Der Chat entscheidet, worüber du redest."],
  fitness:["Der Chat entscheidet über die nächste Übung."], liebe:["Der Chat entscheidet über deine Date-Idee."], tiere:["Der Chat entscheidet den Namen für das neue Spielzeug."], reisen:["Der Chat entscheidet, wohin du als Nächstes gehst."] }},
{ f:"Nächstes Live-Teaser", h:"Ein kurzer Ausschnitt plus Ankündigung: Tag, Uhrzeit, was passiert. Nutze ihn als Anlaufvideo.", k:"Heute Abend. Sei dabei.", i:{
  alltag:["Du kündigst einen gemütlichen Plauder-Abend an."], humor:["Du kündigst eine Mitmach-Show mit dem Chat an."], beauty:["Du kündigst ein Live-Styling an."],
  kreativ:["Du kündigst ein Live-Projekt an."], gaming:["Du kündigst eine Spiel-Session mit Zuschauern an."], wissen:["Du kündigst eine Frage-Runde an."],
  fitness:["Du kündigst ein Mitmach-Training an."], liebe:["Du kündigst einen Abend mit Beziehungsfragen an."], tiere:["Du kündigst ein Live mit deinem Tier an."], reisen:["Du kündigst ein Live von unterwegs an."] }},
{ f:"Was ihr im Live verpasst habt", h:"3 kurze Stellen aus dem letzten Live zusammengeschnitten, mit Zahlen oben. Macht Lust auf das nächste.", k:"3 Dinge, die du gestern verpasst hast.", i:{
  alltag:["Die schönsten Gespräche mit dem Chat."], humor:["Die lustigsten Pannen."], beauty:["Die besten Tipps und Reaktionen."], kreativ:["Der Fortschritt vom Anfang bis zum Ende."],
  gaming:["Die spannendsten Szenen."], wissen:["Die besten Fragen und Antworten."], fitness:["Die härtesten Momente."], liebe:["Die süßesten Chat-Geschichten."],
  tiere:["Alle Auftritte deines Tieres."], reisen:["Die schönsten Orte unterwegs."] }}
];
W.selbstversuch=[
{ f:"Ich teste es 7 Tage", h:"Du probierst etwas eine Woche lang. Am ersten Tag ein Clip, am letzten das Ergebnis. Ehrlich, auch wenn es nicht klappt.", i:{
  alltag:["7 Tage jeden Abend 10 Minuten aufräumen.","Ich habe es eine Woche durchgezogen."],
  humor:["7 Tage zu allem „Ja“ sagen, was harmlos ist.","Das war eine schlechte Idee. Oder?"],
  beauty:["7 Tage eine neue Pflege-Routine.","Ehrliches Ergebnis nach einer Woche."],
  kreativ:["7 Tage jeden Tag eine kleine Zeichnung, ein Lied oder ein Rezept.","Tag 1 gegen Tag 7."],
  gaming:["7 Tage ein Spiel, das du nie spielen würdest.","Ich habe es eine Woche ausgehalten."],
  wissen:["7 Tage ohne Handy in der ersten Stunde nach dem Aufstehen.","Das hat sich verändert."],
  fitness:["7 Tage jeden Tag 10.000 Schritte.","Was eine Woche wirklich bringt."],
  liebe:["7 Tage jeden Tag ein Kompliment an deinen Partner oder eine Freundin.","Ihre Reaktion an Tag 7."],
  tiere:["7 Tage deinem Tier einen neuen Trick beibringen.","Hat es geklappt?"],
  reisen:["7 Tage jeden Tag ein neuer Ort in deiner Stadt.","Ich wohne hier seit Jahren und kannte das nicht."] }},
{ f:"Ich mache, was das Internet sagt", h:"Du folgst einem bekannten Tipp aus dem Internet und zeigst, ob er funktioniert.", k:"Das Internet hat gesagt, das klappt.", i:{
  alltag:["Ein bekannter Putz-Trick."], humor:["Ein Life-Hack, der zu gut klingt, um wahr zu sein."], beauty:["Ein Frisur-Trick aus einem viralen Video."],
  kreativ:["Ein Mal- oder Koch-Trick aus dem Netz."], gaming:["Ein angeblicher Trick in einem Spiel."], wissen:["Eine Lern-Methode aus dem Netz."],
  fitness:["Eine Übung, die angeblich alles verändert."], liebe:["Ein Beziehungs-Tipp aus dem Netz."], tiere:["Ein Trick, wie Tiere angeblich ruhiger werden."], reisen:["Ein Pack-Trick aus dem Netz."] }},
{ f:"Erster Versuch gegen 10. Versuch", h:"Du übst etwas, das du noch nicht kannst. Zeig den ersten und den zehnten Versuch nebeneinander.", k:"Versuch 1. Und dann Versuch 10.", i:{
  alltag:["Pfannkuchen in der Luft wenden."], humor:["Einen Zungenbrecher fehlerfrei sagen."], beauty:["Einen Flechtzopf oder Lidstrich."], kreativ:["Ein Gesicht zeichnen."],
  gaming:["Eine schwere Stelle in einem Spiel."], wissen:["Ein Gedicht oder eine Sprache: 10 Sätze."], fitness:["Einen Handstand oder Liegestütz."], liebe:["Ein Lied für jemanden singen."],
  tiere:["Ein Foto, auf dem dein Tier stillhält."], reisen:["Einen Satz in einer fremden Sprache."] }},
{ f:"Ich lasse euch entscheiden", h:"Du fragst im Video, was du ausprobieren sollst, und machst danach das, was die meisten Kommentare sagen. Teil 2 ist das Ergebnis.", k:"Ihr entscheidet. Ich mache es.", i:{
  alltag:["Was du morgen kochst."], humor:["Welche peinliche Aufgabe du machst."], beauty:["Welchen Look du trägst."], kreativ:["Was du als Nächstes erschaffst."],
  gaming:["Welches Spiel du startest."], wissen:["Welches Thema du lernst."], fitness:["Welche Challenge du machst."], liebe:["Welche Date-Idee du testest."],
  tiere:["Welchen Trick du übst."], reisen:["Wohin dein nächster Ausflug geht."] }}
];
W.interviewer=[
{ f:"Eine Frage an viele", h:"Du stellst Menschen (Familie, Freunde, Zuschauer per Video-Antwort) dieselbe Frage. Schnelle Schnitte. Fremde nur mit Erlaubnis filmen.", k:"Ich habe allen die gleiche Frage gestellt.", i:{
  alltag:["„Was war dein schönster Moment als Kind?“"], humor:["„Was ist das Dümmste, was du je gekauft hast?“"], beauty:["„Was ist dein Lieblingsteil im Schrank?“"],
  kreativ:["„Was würdest du malen, wenn du es könntest?“"], gaming:["„Welches Spiel hat dich geprägt?“"], wissen:["„Was hättest du gern früher gewusst?“"],
  fitness:["„Was motiviert dich zum Sport?“"], liebe:["„Woran hast du gemerkt, dass du verliebt bist?“"], tiere:["„Wenn dein Tier reden könnte, was würde es sagen?“"],
  reisen:["„Wohin würdest du morgen fliegen?“"] }},
{ f:"Interview mit jemandem aus deinem Leben", h:"Eine Person, 3 Fragen, ehrliche Antworten. Beide im Bild oder abwechselnd.", k:"Ich habe sie Dinge gefragt, die ich nie gefragt habe.", i:{
  alltag:["Deine Mama oder dein Papa über dich als Kind."], humor:["Deine beste Freundin über deine peinlichsten Momente."], beauty:["Jemand aus der Familie über deinen Stil früher."],
  kreativ:["Jemand, der dein Hobby nicht versteht."], gaming:["Jemand, der noch nie gespielt hat."], wissen:["Eine ältere Person über ihre beste Lebensweisheit."],
  fitness:["Dein Trainingspartner über dich."], liebe:["Dein Partner über euer erstes Treffen."], tiere:["Du interviewst dein Tier und sprichst die Antworten."], reisen:["Jemand, der dich auf einer Reise begleitet hat."] }},
{ f:"Schnelle Fragen, schnelle Antworten", h:"10 Fragen in 30 Sekunden. Keine Zeit zum Nachdenken. Lustig, wenn jemand sich verhaspelt.", k:"10 Fragen. Keine Zeit zum Nachdenken.", i:{
  alltag:["Deine Familie über eure Gewohnheiten."], humor:["Deine Freunde über dich, ohne zu überlegen."], beauty:["Dies oder das in Sachen Style."], kreativ:["Dies oder das in deinem Hobby."],
  gaming:["Dies oder das in Spielen."], wissen:["Fragen zum Allgemeinwissen."], fitness:["Dies oder das beim Sport."], liebe:["Fragen an dein Gegenüber über euch."],
  tiere:["Fragen zu deinem Tier."], reisen:["Dies oder das beim Reisen."] }},
{ f:"Zuschauer-Fragen an jemanden", h:"Sammle Fragen in den Kommentaren und lass eine andere Person (z. B. Partner, Freundin, Elternteil) sie beantworten.", k:"Ihr habt gefragt. Sie antwortet.", i:{
  alltag:["Fragen an deine Kinder oder Eltern."], humor:["Fragen an deine lustigste Freundin."], beauty:["Fragen an jemanden mit tollem Stil."], kreativ:["Fragen an jemanden, der dein Werk liebt."],
  gaming:["Fragen an deinen Mitspieler."], wissen:["Fragen an jemanden mit viel Lebenserfahrung."], fitness:["Fragen an deinen Trainingspartner."], liebe:["Fragen an deinen Partner."],
  tiere:["Fragen an dein Tier, du sprichst die Antworten."], reisen:["Fragen an deinen Reisebuddy."] }}
];
W.performer=[
{ f:"Dein Talent in 15 Sekunden", h:"Zeig, was du richtig gut kannst. Ohne Erklärung, nur das Können. Musik nur mit „Approved for business use“ oder dein eigener Ton.", i:{
  alltag:["Etwas, das du im Haushalt unfassbar schnell kannst.","Ich bin darin heimlich Weltmeisterin."],
  humor:["Eine Stimme oder Nachmache, die du perfekt kannst.","Erkennst du, wen ich nachmache?"],
  beauty:["Ein Look in Rekordzeit.","Schaffe ich das in 15 Sekunden?"],
  kreativ:["Du singst, spielst, malst oder kochst etwas Kleines, das sitzt.","Nur 15 Sekunden. Hör zu."],
  gaming:["Dein schnellster Trick im Spiel.","Das hier habe ich 100 Mal geübt."],
  wissen:["Du rechnest, buchstabierst oder merkst dir etwas blitzschnell.","Mein nutzlosestes Talent."],
  fitness:["Eine Übung, die kaum jemand schafft.","Versuch das mal."],
  liebe:["Ihr macht etwas zusammen, das perfekt eingespielt ist.","So eingespielt sind wir."],
  tiere:["Ein Trick, den du mit deinem Tier zeigst.","Er macht das nur für die Kamera."],
  reisen:["Ein Talent, das du an einem schönen Ort zeigst.","Gleiche Sache, bessere Kulisse."] }},
{ f:"Mach es nach", h:"Du zeigst etwas Kurzes und forderst die Zuschauer auf, es nachzumachen und als Duett zu posten.", k:"Mach es nach. Ich will dein Duett sehen.", i:{
  alltag:["Eine Handbewegung, die Kinder lieben."], humor:["Ein Gesichtsausdruck auf Kommando."], beauty:["Ein schneller Frisur-Griff."], kreativ:["Eine Mini-Melodie oder ein Klatsch-Rhythmus."],
  gaming:["Eine Fingerübung wie am Controller."], wissen:["Ein Gedächtnis-Trick mit 5 Wörtern."], fitness:["Eine 10-Sekunden-Übung."], liebe:["Eine Paar-Pose."],
  tiere:["Ein Trick für dein Tier."], reisen:["Ein Satz in einer fremden Sprache."] }},
{ f:"Live-Gefühl im Video", h:"Du machst eine Mini-Show wie im Live, direkt in die Kamera, mit Energie. Am Ende: „Mehr davon im Live.“", k:"Das ist nur ein Vorgeschmack.", i:{
  alltag:["Du erzählst einen Familien-Moment mit voller Energie."], humor:["Ein kurzer Comedy-Moment."], beauty:["Eine Mini-Modenschau im Flur."], kreativ:["Ein kurzer Auftritt mit deinem Können."],
  gaming:["Du kommentierst eine Spielszene wie ein Sportreporter."], wissen:["Eine Mini-Show mit einem Rätsel."], fitness:["Ein Mini-Workout mit Anfeuern."], liebe:["Ein kleines Ständchen."],
  tiere:["Dein Tier und du als Show-Duo."], reisen:["Du moderierst einen Ort wie im Fernsehen."] }},
{ f:"Hinter den Kulissen deines Talents", h:"Zeig erst das fertige Können, dann wie oft du geübt hast. Die Fehlversuche machen sympathisch.", k:"Das sieht leicht aus. War es nicht.", i:{
  alltag:["Dein perfekter Kuchen und die Versuche davor."], humor:["Ein Sketch und alle Versprecher."], beauty:["Ein perfekter Lidstrich und die Fehlversuche."], kreativ:["Ein Auftritt und die Probe davor."],
  gaming:["Ein Trick und die Fehlversuche."], wissen:["Ein Vortrag und die Versprecher."], fitness:["Eine Übung und die ersten Versuche."], liebe:["Ein gemeinsames Foto und die Versuche davor."],
  tiere:["Ein Trick mit deinem Tier und die Pannen."], reisen:["Ein schönes Foto und wie es entstanden ist."] }}
];
W.mutmacher=[
{ f:"Ein Satz für alle, die gerade …", h:"Direkt in die Kamera, ruhig. Oben: „Für alle, die gerade …“. Ein ehrlicher Satz aus deinem Leben, kein Kalenderspruch.", i:{
  alltag:["Für alle, die gerade zwischen Familie und allem anderen zerrissen sind.","Das ist für dich."],
  humor:["Für alle, die sich heute blamiert haben: Deine Geschichte zum Trost.","Du bist nicht allein. Hier ist meine."],
  beauty:["Für alle, die sich heute nicht schön finden.","Bevor du heute in den Spiegel schaust."],
  kreativ:["Für alle, die sich nicht trauen, ihr Werk zu zeigen.","Zeig es trotzdem."],
  gaming:["Für alle, die heute nur verloren haben.","Das sagt dir keiner, aber …"],
  wissen:["Für alle, die das Gefühl haben, zu spät dran zu sein.","Du bist nicht zu spät."],
  fitness:["Für alle, die heute keine Lust hatten und trotzdem gegangen sind.","Das hier ist für dich."],
  liebe:["Für alle, die gerade Herzschmerz haben.","Wenn es gerade wehtut, hör kurz zu."],
  tiere:["Für alle, die ein Tier verloren haben.","Für alle, die das kennen."],
  reisen:["Für alle, die sich nicht trauen, allein loszufahren.","Ich hatte auch Angst."] }},
{ f:"Was ich gern früher gehört hätte", h:"Du sprichst zu deinem jüngeren Ich. Ein altes Foto im Bild hilft.", k:"Wenn ich meinem jüngeren Ich etwas sagen könnte.", i:{
  alltag:["Über Familie und Verantwortung."], humor:["Über Peinlichkeiten, die später lustig werden."], beauty:["Über das eigene Aussehen."], kreativ:["Über Mut und Talent."],
  gaming:["Über das, was andere über dein Hobby sagen."], wissen:["Über Schule, Noten und Erfolg."], fitness:["Über deinen Körper."], liebe:["Über Liebe und Grenzen."],
  tiere:["Über Verantwortung für ein Tier."], reisen:["Über Mut, Neues zu sehen."] }},
{ f:"Kleiner Schritt für heute", h:"Du gibst einen kleinen, machbaren Schritt für heute. Konkret, unter 5 Minuten.", k:"Nur ein kleiner Schritt. Heute.", i:{
  alltag:["Eine Sache, die du heute für dich tust."], humor:["Heute lachst du über eine Sache, die schiefging."], beauty:["Heute sagst du dir eine nette Sache im Spiegel."], kreativ:["Heute machst du 5 Minuten dein Hobby."],
  gaming:["Heute spielst du nur zum Spaß, ohne Druck."], wissen:["Heute schreibst du ein Ziel auf."], fitness:["Heute gehst du 5 Minuten raus."], liebe:["Heute schreibst du jemandem, der dir fehlt."],
  tiere:["Heute nimmst du dir 5 Minuten nur für dein Tier."], reisen:["Heute planst du einen Ausflug für das Wochenende."] }},
{ f:"Ehrlich: mein schwerster Moment", h:"Du erzählst kurz und ehrlich, was schwer war und was geholfen hat. Ruhige Musik oder keine. Nichts, was du später bereust.", k:"Das habe ich noch nie so erzählt.", i:{
  alltag:["Eine schwere Phase in der Familie."], humor:["Ein Moment, in dem Humor dich gerettet hat."], beauty:["Wie du gelernt hast, dich zu mögen."], kreativ:["Als du fast aufgehört hättest."],
  gaming:["Als dein Hobby dir in einer schweren Zeit geholfen hat."], wissen:["Ein Rückschlag und was du daraus gelernt hast."], fitness:["Als dein Körper nicht so wollte wie du."], liebe:["Eine Trennung und was danach kam."],
  tiere:["Wie dein Tier dir durch etwas geholfen hat."], reisen:["Eine Reise, die dich verändert hat."] }}
];
W.aesthet=[
{ f:"Ruhiger Moment, schön gefilmt", h:"Kein Text, keine Worte. Langsame, schöne Aufnahmen, gutes Licht (Fenster). Ein Satz oben reicht.", i:{
  alltag:["Ein ruhiger Morgen mit Kaffee oder Tee.","Mein liebster Moment des Tages."],
  humor:["Ein ästhetisches Video, das am Ende komplett kippt.","Alles schön, bis …"],
  beauty:["Deine Pflege-Routine im Abendlicht.","5 Minuten nur für mich."],
  kreativ:["Farben, die sich mischen, oder Teig, der aufgeht.","Schau einfach zu."],
  gaming:["Dein Setup in der Nacht mit Licht.","Mein Lieblingsplatz um Mitternacht."],
  wissen:["Ein ruhiger Lern- oder Lesemoment.","So sieht Fokus aus."],
  fitness:["Ein Spaziergang oder Dehnen im Morgenlicht.","Bewegung, die guttut."],
  liebe:["Hände, Blicke, kleine Gesten, ohne Gesichter.","Liebe in Kleinigkeiten."],
  tiere:["Dein Tier beim Schlafen in der Sonne.","Mehr braucht es nicht."],
  reisen:["Ein Ort im goldenen Licht.","Hier bleibe ich."] }},
{ f:"Farbthema", h:"Alles im Video hat eine Farbe. Schnelle, schöne Schnitte im Takt. Oben nur die Farbe als Wort.", k:"Alles in einer Farbe.", i:{
  alltag:["Gegenstände in deiner Wohnung in einer Farbe."], humor:["Du suchst verzweifelt etwas in einer Farbe und findest nur Unsinn."], beauty:["Ein Look in einer Farbe von Kopf bis Fuß."],
  kreativ:["Ein Werk nur mit einer Farbe."], gaming:["Dein Setup in einer Lichtfarbe."], wissen:["Deine Notizen in einer Farbe."], fitness:["Dein Trainingsoutfit und Essen in einer Farbe."],
  liebe:["Kleine Dinge in Rot, die euch verbinden."], tiere:["Dinge deines Tieres in einer Farbe."], reisen:["Ein Ort in seiner Hauptfarbe."] }},
{ f:"Das Schöne im Alltag", h:"Ganz normale Dinge so filmen, dass sie besonders aussehen: Nahaufnahme, Zeitlupe, Gegenlicht.", k:"Ganz normal. Und trotzdem schön.", i:{
  alltag:["Wäsche, die im Wind hängt."], humor:["Etwas Hässliches, das du wie ein Kunstwerk filmst."], beauty:["Parfüm, Schmuck, Stoffe in Nahaufnahme."], kreativ:["Werkzeuge deines Hobbys in Nahaufnahme."],
  gaming:["Licht auf Tasten und Controller."], wissen:["Seiten eines Buches, Stift auf Papier."], fitness:["Wasser, Schuhe, Atem in der Kälte."], liebe:["Zwei Tassen auf dem Tisch."],
  tiere:["Fell, Pfoten, Augen in Nahaufnahme."], reisen:["Regen auf dem Fenster im Zug."] }},
{ f:"Ordnung, die beruhigt", h:"Etwas wird schön sortiert oder aufgereiht. Ton von Gegenständen statt Musik wirkt besonders gut.", k:"Das beruhigt mehr als jede Musik.", i:{
  alltag:["Kühlschrank einräumen."], humor:["Du sortierst etwas völlig Sinnloses mit großem Ernst."], beauty:["Schminke oder Schmuck sortieren."], kreativ:["Stifte nach Farben ordnen."],
  gaming:["Spiele oder Kabel ordnen."], wissen:["Deinen Schreibtisch für die Woche vorbereiten."], fitness:["Essen für die Woche vorbereiten."], liebe:["Fotos in ein Album kleben."],
  tiere:["Spielzeug deines Tieres einräumen."], reisen:["Einen Koffer ordentlich packen."] }}
];
})();

/* ---------- Nachschub 20.12.2026: Wochen 5 bis 8 (ab 11.01.2027) ---------- */
(()=>{ const W=window.LDA_VI.w, add=(t,xs)=>{ W[t]=(W[t]||[]).concat(xs); };
add("sketch",[
{ f:"Die Szene, aber jede Wiederholung wird schlimmer", h:"Dieselbe kurze Szene 3 Mal hintereinander, jedes Mal ein bisschen absurder. Die dritte Version ist die Pointe.", k:"Version 3 ist leider wahr.", i:{
  alltag:["Kind fragt „Warum?“: beim ersten Mal erklärst du, beim dritten Mal erklärst du das Universum.","Er hat nur „Warum?“ gefragt."],
  humor:["Du sagst beim Bäcker „Gleichfalls“, obwohl er „Guten Appetit“ gesagt hat. Jede Version wird peinlicher.","Ich sag einfach nie wieder was."],
  beauty:["„Nur kurz Wimperntusche“: Version 3 ist das volle Make-up mit Glitzerlidschatten.","Es sollte nur kurz gehen."],
  kreativ:["„Ich räume nur kurz den Basteltisch auf“: am Ende ist ein neues Projekt angefangen.","Aufräumen. Das war der Plan."],
  gaming:["„Nur noch eine Runde“: Version 3 spielt um 4 Uhr morgens.","Eine Runde. Ehrenwort."],
  wissen:["„Ich lerne jetzt“: erst Handy weg, dann Schreibtisch putzen, dann Fenster putzen.","Ich bin so produktiv. Nur nicht beim Lernen."],
  fitness:["„Ich dehne mich nur kurz“: Version 3 ist ein Nickerchen auf der Matte.","Dehnen zählt doch auch."],
  liebe:["„Ich bin nicht sauer“: jede Version sagt es mit mehr Lächeln und weniger Wahrheit.","Ich bin NICHT sauer."],
  tiere:["Du sagst „Nein“ zu deinem Tier. Bei Version 3 teilst du dein Essen mit ihm.","Ich bin hier der Chef. Angeblich."],
  reisen:["„Ich packe leicht“: Version 3 ist ein zweiter Koffer nur für Schuhe.","Handgepäck reicht. Sagte ich."] }},
{ f:"Wenn … ein Mensch wäre", h:"Du spielst eine Sache, ein Gefühl oder einen Ort als Person. Kostüm muss nicht sein, die Haltung macht es.", i:{
  alltag:["Wenn der Montag ein Mitbewohner wäre.","Er zieht jede Woche wieder ein."],
  humor:["Wenn die Autokorrektur ein Mensch wäre und dir ständig ins Wort fällt.","Ich wollte „Hallo“ schreiben."],
  beauty:["Wenn dein Lockenstab ein beleidigter Kollege wäre.","Er hat heute keine Lust auf Locken."],
  kreativ:["Wenn deine Inspiration ein Mensch wäre, der immer um 3 Uhr nachts klingelt.","Warum kommt sie nie um 15 Uhr?"],
  gaming:["Wenn der Ladebalken ein Mensch wäre.","99 %. Seit 10 Minuten."],
  wissen:["Wenn die Prokrastination eine beste Freundin wäre.","Sie hat immer Zeit für mich."],
  fitness:["Wenn der Muskelkater ein Mensch wäre, der dich am nächsten Tag besucht.","Er kommt immer einen Tag später."],
  liebe:["Wenn die Eifersucht ein Mensch wäre, der neben euch auf dem Sofa sitzt.","Wir sind zu dritt in dieser Beziehung."],
  tiere:["Wenn dein Haustier ein Mensch wäre und du zu Besuch bei ihm.","Ich wohne hier nur."],
  reisen:["Wenn das Navi ein Mensch wäre, der langsam die Geduld verliert.","Bitte wenden. BITTE."] }},
{ f:"Der Satz, den jeder kennt", h:"Ein Satz, den alle aus dem echten Leben kennen, wird zur kurzen Szene. Der Satz steht als Text-Hook oben.", i:{
  alltag:["„Wir haben Essen zu Hause.“ Du spielst das Essen zu Hause.","Das Essen zu Hause, ehrlich gesagt."],
  humor:["„Ich bin in 5 Minuten da.“ Die Kamera zeigt, wo du wirklich bist.","5 Minuten. Mindestens."],
  beauty:["„Ich hab nichts zum Anziehen.“ Kamera fährt über den vollen Schrank.","Ich hab wirklich nichts."],
  kreativ:["„Das kann mein Kind auch.“ Du zeigst, wie lange dein Bild wirklich gedauert hat.","Klar. Dein Kind."],
  gaming:["„Mach das sofort aus, Essen ist fertig!“ Du stehst vor dem letzten Level.","Jedes Mal genau DANN."],
  wissen:["„Das brauchst du später nie wieder.“ Schnitt: du brauchst es heute.","Mein Lehrer hatte unrecht."],
  fitness:["„Ab Montag mach ich Sport.“ Zeige 5 Montage hintereinander.","Dieser Montag aber wirklich."],
  liebe:["„Wir müssen reden.“ Beide malen sich das Schlimmste aus, dann geht es um den Einkauf.","Die drei schlimmsten Worte."],
  tiere:["„Der tut nichts.“ Dein Tier zeigt, was es alles tut.","Er tut nichts. Außer alles."],
  reisen:["„Sind wir bald da?“ Gespielt vom Kind, dann von dir als Erwachsener.","Manche Fragen werden nie alt."] }},
{ f:"Der stille Sketch", h:"Kein Wort, nur Mimik, Blicke und Text am Rand. Funktioniert ohne Ton und mit jeder Musik aus der Commercial Music Library.", k:"Kein Wort. Und du weißt trotzdem alles.", i:{
  alltag:["Der Blick, wenn jemand den letzten Joghurt gegessen hat."],
  humor:["Du merkst im Aufzug, dass du gerade laut gesungen hast."],
  beauty:["Du siehst dein Spiegelbild im Schaufenster bei Wind."],
  kreativ:["Jemand fasst dein frisch gemaltes Bild an."],
  gaming:["Dein Mitspieler sagt „Ich hab alles im Griff“."],
  wissen:["Der Moment, wenn die Prüfungsfrage genau die ist, die du nicht gelernt hast."],
  fitness:["Die Trainerin sagt „Noch 10“, nachdem sie „die letzten 5“ gesagt hat."],
  liebe:["Dein Schatz sagt „Ich koche heute“, und du siehst die Küche."],
  tiere:["Dein Tier hört die Leckerli-Tüte aus zwei Zimmern Entfernung."],
  reisen:["Am Gepäckband: Alle Koffer kommen, deiner nicht."] }}
]);
add("erzaehler",[
{ f:"Ich hätte nie gedacht, dass …", h:"Erster Satz: „Ich hätte nie gedacht, dass …“. Dann erzählst du, wie es dazu kam. Die Auflösung kommt erst am Ende.", i:{
  alltag:["… ein Einkaufszettel unsere Familie so zum Streiten bringt.","Es ging um Toastbrot."],
  humor:["… ich mal von einer Taube verfolgt werde.","Ich übertreibe nicht."],
  beauty:["… ein Friseurbesuch mein ganzes Wochenende verändert.","Ich wollte nur Spitzen schneiden."],
  kreativ:["… ein Fehler mein bestes Werk wird.","Eigentlich wollte ich es wegwerfen."],
  gaming:["… ich mal gegen ein 10-jähriges Kind so verliere.","Er hat nicht mal hingeschaut."],
  wissen:["… ein einziger Satz meine Einstellung zu Geld ändert.","Der Satz kam von meiner Oma."],
  fitness:["… ich mal freiwillig um 6 Uhr laufen gehe.","Und es kam noch schlimmer: Es macht Spaß."],
  liebe:["… unser erstes Date so endet.","Spoiler: im Krankenhaus. Aber nicht schlimm."],
  tiere:["… mein Haustier mich mal so blamiert.","Vor ALLEN Nachbarn."],
  reisen:["… ich mal ohne Schuhe am Flughafen stehe.","Und das war noch der beste Teil."] }},
{ f:"Die Geschichte hinter dem Ding", h:"Halte einen Gegenstand in die Kamera und erzähl, warum du ihn nie hergeben würdest.", k:"Sieht nach nichts aus. Ist aber alles.", i:{
  alltag:["Ein alter Schlüssel aus der ersten eigenen Wohnung."],
  humor:["Ein völlig hässliches Geschenk, das du trotzdem aufhebst."],
  beauty:["Ein Lippenstift, der dich an einen besonderen Tag erinnert."],
  kreativ:["Dein allererstes Werk, auch wenn es schlecht ist."],
  gaming:["Ein alter Controller oder ein Spiel aus deiner Kindheit."],
  wissen:["Ein Zettel oder Brief, der dich weitergebracht hat."],
  fitness:["Deine ersten Laufschuhe oder eine Medaille."],
  liebe:["Ein Kinoticket oder Zettel vom ersten Treffen."],
  tiere:["Das erste Spielzeug deines Tieres."],
  reisen:["Ein Souvenir mit einer schiefgelaufenen Geschichte."] }},
{ f:"Rate, wie es ausgeht", h:"Erzähl eine Situation bis kurz vor dem Ende. Frag: „Was glaubt ihr, wie ging es aus?“ Auflösung im nächsten Video. Das bringt Kommentare.", k:"Rate, bevor ich es verrate.", i:{
  alltag:["Der Nachbar klingelt um Mitternacht mit einer seltsamen Bitte."],
  humor:["Du hast aus Versehen eine Sprachnachricht an die falsche Person geschickt."],
  beauty:["Du hast dir selbst die Haare gefärbt, eine Stunde vor einer Feier."],
  kreativ:["Du hast ein Bild verkauft und dann gemerkt, wer es gekauft hat."],
  gaming:["Du findest nach 2 Jahren einen alten Spielstand. Was ist darin?"],
  wissen:["Du hattest ein Vorstellungsgespräch und alles ging schief, bis auf eine Sache."],
  fitness:["Du hast dich zu einem Lauf angemeldet, ohne zu wissen, wie lang er ist."],
  liebe:["Du hast deinem Schatz eine Überraschung geplant, er hatte dieselbe Idee."],
  tiere:["Dein Tier war 3 Stunden verschwunden. Wo war es?"],
  reisen:["Du hast den falschen Zug genommen. Wo bist du gelandet?"] }},
{ f:"Die Geschichte in 5 Fotos", h:"Zeig 5 Fotos aus deiner Galerie nacheinander (grüner Hintergrund oder Bildschirm filmen) und erzähl zu jedem einen Satz. Das letzte Foto ist die Pointe.", i:{
  alltag:["Wie aus einem leeren Zimmer ein Kinderzimmer wurde.","Foto 5 erklärt alles."],
  humor:["5 Fotos von einem Tag, an dem alles schiefging.","Es wurde mit jedem Foto schlimmer."],
  beauty:["Deine Frisuren der letzten 10 Jahre.","Foto 3 hätte nie passieren dürfen."],
  kreativ:["Wie ein Werk entstanden ist, vom ersten Strich bis fertig.","Bei Foto 2 wollte ich aufgeben."],
  gaming:["Deine Gaming-Ecke früher bis heute.","Foto 1 war mein ganzer Stolz."],
  wissen:["5 Fotos von dem Jahr, in dem sich alles geändert hat.","Foto 4 war der Wendepunkt."],
  fitness:["5 Fotos von deinen Laufstrecken oder Trainingsorten.","Am Anfang war es nur der Flur."],
  liebe:["Eure Geschichte in 5 Fotos, ohne Gesichter zu zeigen, wenn ihr nicht wollt.","Foto 1 hat er nie gesehen."],
  tiere:["Dein Tier vom ersten Tag bis heute.","So klein war er mal."],
  reisen:["Eine Reise, bei der nichts nach Plan lief.","Foto 5 war nicht geplant."] }}
]);
add("erklaerer",[
{ f:"Was passiert eigentlich, wenn …", h:"Eine Frage, die sich jeder schon gestellt hat, in 3 kurzen Schritten beantwortet. Frage als Text-Hook.", i:{
  alltag:["… man Nudeln ohne Salz kocht?","Ich hab es ausprobiert."],
  humor:["… man im Fahrstuhl falsch herum steht?","Ein kleines Experiment unter Menschen."],
  beauty:["… man Make-up nie richtig abschminkt?","Deine Haut erzählt es dir."],
  kreativ:["… man Acryl und Wasserfarbe mischt?","Ich hab es für euch getestet."],
  gaming:["… man den Akku immer auf 100 % lädt?","Dein Handy findet das nicht so toll."],
  wissen:["… du jeden Tag 1 Euro sparst?","Klingt nach nichts. Ist es nicht."],
  fitness:["… man eine Woche lang nur 4.000 Schritte macht?","Dein Körper merkt es schneller, als du denkst."],
  liebe:["… man im Streit sofort „Du immer“ sagt?","Warum dieser Satz jeden Streit länger macht."],
  tiere:["… dein Hund zu wenig schnüffeln darf?","Schnüffeln ist für ihn wie Lesen."],
  reisen:["… man im Ausland nur mit Karte zahlt?","Manchmal klappt es nicht."] }},
{ f:"Das Wort, das alle falsch benutzen", h:"Ein Begriff aus deiner Nische, den viele falsch verstehen. Erst die falsche Bedeutung, dann die richtige.", k:"Du benutzt dieses Wort wahrscheinlich falsch.", i:{
  alltag:["„Bio“: was es heißt und was nicht."],
  humor:["„Ironie“: ist Regen an deiner Hochzeit wirklich ironisch?"],
  beauty:["„Wasserfest“ bei Mascara."],
  kreativ:["„Kopie“ gegen „Inspiration“."],
  gaming:["„Lag“ gegen „Ruckeln“."],
  wissen:["„Theorie“ in der Wissenschaft."],
  fitness:["„Kalorien verbrennen“."],
  liebe:["„Toxisch“."],
  tiere:["„Dominanz“ bei Hunden."],
  reisen:["„Last Minute“."] }},
{ f:"3 Zahlen, die dich überraschen", h:"Drei Zahlen zu deinem Thema, jede in großer Schrift. Zu jeder ein Satz. Die überraschendste kommt zuletzt.", k:"Die dritte Zahl glaubt mir keiner.", i:{
  alltag:["Wie viele Minuten wir am Tag suchen (Schlüssel, Handy, Socken)."],
  humor:["Wie oft wir am Tag lachen, als Kind und als Erwachsene."],
  beauty:["Wie viele Produkte im Bad wirklich benutzt werden."],
  kreativ:["Wie viele Skizzen hinter einem berühmten Bild stecken."],
  gaming:["Wie viele Stunden du im Jahr wartest, bis Spiele geladen sind."],
  wissen:["Wie viele Wörter ein Mensch am Tag liest."],
  fitness:["Wie viele Schritte du wirklich brauchst."],
  liebe:["Wie lange Paare im Schnitt zum ersten „Ich liebe dich“ brauchen."],
  tiere:["Wie viele Stunden Katzen am Tag schlafen."],
  reisen:["Wie viele Koffer am Flughafen jeden Tag verloren gehen."] }},
{ f:"Richtig oder falsch? Du entscheidest", h:"Stell eine Behauptung auf, mach eine kurze Pause („Schreib es in die Kommentare“) und lös dann auf.", k:"Richtig oder falsch? Entscheide, bevor ich auflöse.", i:{
  alltag:["Warmes Wasser friert schneller als kaltes."],
  humor:["Lachen ist ansteckend, sogar über das Handy."],
  beauty:["Haare wachsen schneller, wenn man sie oft schneidet."],
  kreativ:["Linkshänder sind kreativer."],
  gaming:["Handy über Nacht laden macht den Akku kaputt."],
  wissen:["Wir nutzen nur 10 % unseres Gehirns."],
  fitness:["Muskeln werden zu Fett, wenn man aufhört zu trainieren."],
  liebe:["Gegensätze ziehen sich an."],
  tiere:["Katzen landen immer auf den Füßen."],
  reisen:["Im Flugzeug schmeckt Essen anders."] }}
]);
add("remix",[
{ f:"Der Trend in Zeitlupe erklärt", h:"Nimm ein Format, das gerade überall ist, und zeig es Schritt für Schritt langsam, mit Text, was gerade passiert. Nur Formate, die ohne bestimmten Sound funktionieren.", i:{
  alltag:["Ein aktueller Format-Trend, nachgespielt mit deiner Familie in Zeitlupe.","So entsteht dieser Trend wirklich."],
  humor:["Du machst den Trend so ernst, als wäre es eine Doku.","Eine Doku über diesen Trend."],
  beauty:["Ein Verwandlungs-Format mit Text bei jedem Schritt.","Jeder Schritt erklärt."],
  kreativ:["Ein Trend-Format, aber jeder Schritt wird gezeichnet oder gebastelt.","Diesen Trend hab ich gemalt."],
  gaming:["Ein Trend-Format mit deinem Spiel nachgestellt.","Dieser Trend im Spiel."],
  wissen:["Du erklärst, warum dieser Trend so gut funktioniert.","Warum alle das gerade machen."],
  fitness:["Ein Trend-Format als Übung umgesetzt.","Dieser Trend ist eigentlich ein Workout."],
  liebe:["Das Format mit deinem Partner oder einer Freundin.","Wir haben es versucht."],
  tiere:["Das Format mit deinem Tier, so gut es mitmacht.","Er hat es fast verstanden."],
  reisen:["Das Format an einem besonderen Ort.","Dieser Trend, aber hier."] }},
{ f:"Ein Trend, drei Generationen", h:"Dasselbe Format, gemacht von dir, einem jüngeren und einem älteren Menschen (Familie, Freunde). Oder du spielst alle drei.", k:"Drei Generationen, ein Trend.", i:{
  alltag:["Mama, Kind und du machen dasselbe Format."],
  humor:["Du spielst Oma, Teenie und dich im selben Trend."],
  beauty:["Drei Generationen zeigen ihren Lieblingslook."],
  kreativ:["Drei Generationen malen dasselbe Motiv."],
  gaming:["Drei Generationen spielen dasselbe einfache Spiel."],
  wissen:["Drei Generationen beantworten dieselbe Frage."],
  fitness:["Drei Generationen machen dieselbe Übung."],
  liebe:["Drei Generationen erzählen, wie sie sich kennengelernt haben."],
  tiere:["Ein junges und ein altes Tier im selben Format."],
  reisen:["Drei Generationen erzählen ihre beste Reise in einem Satz."] }},
{ f:"Der Trend, aber in deiner Stadt", h:"Ein aktuelles Format mit einem typischen Ort oder einer typischen Sache aus deiner Gegend. Lokale Zuschauer fühlen sich sofort angesprochen.", i:{
  alltag:["Das Format beim Bäcker um die Ecke.","Nur Leute aus meiner Stadt verstehen das."],
  humor:["Dein Dialekt im aktuellen Format.","Mit Dialekt ist alles lustiger."],
  beauty:["Ein Look, inspiriert von deiner Stadt.","Meine Stadt als Make-up."],
  kreativ:["Deine Stadt als Zeichnung im Trend-Format.","Meine Stadt, gemalt."],
  gaming:["Deine Stadt im Spiel nachgebaut.","Ich hab meine Stadt gebaut."],
  wissen:["Ein Fakt über deine Stadt, den kaum einer kennt.","Das weiß hier fast keiner."],
  fitness:["Ein Workout an einem bekannten Ort deiner Stadt.","Mein Fitnessstudio ist die Stadt."],
  liebe:["Der schönste Platz für ein Date in deiner Stadt.","Hier würde ich jeden hinführen."],
  tiere:["Dein Tier an seinem Lieblingsort in der Stadt.","Sein Lieblingsplatz."],
  reisen:["Ein Ort in deiner Stadt, der aussieht wie im Urlaub.","Sieht aus wie Urlaub. Ist zu Hause."] }},
{ f:"Der Trend in 3 Schwierigkeitsstufen", h:"Leicht, mittel, Profi: dasselbe Format dreimal, jedes Mal anspruchsvoller. Frag am Ende, welche Stufe die Zuschauer schaffen.", k:"Welche Stufe schaffst du?", i:{
  alltag:["Frühstück machen: leicht, mittel, Profi."],
  humor:["Eine Ausrede erfinden: leicht, mittel, Profi."],
  beauty:["Eine Frisur: leicht, mittel, Profi."],
  kreativ:["Ein Herz zeichnen: leicht, mittel, Profi."],
  gaming:["Eine Aufgabe im Spiel: leicht, mittel, Profi."],
  wissen:["Eine Kopfrechnung: leicht, mittel, Profi."],
  fitness:["Liegestütze: leicht, mittel, Profi."],
  liebe:["Ein Kompliment machen: leicht, mittel, Profi."],
  tiere:["Ein Trick mit deinem Tier: leicht, mittel, Profi."],
  reisen:["Koffer packen: leicht, mittel, Profi."] }}
]);
})();

(()=>{ const W=window.LDA_VI.w, add=(t,xs)=>{ W[t]=(W[t]||[]).concat(xs); };
add("verwandler",[
{ f:"Rückwärts verwandelt", h:"Fang mit dem fertigen Ergebnis an und spul rückwärts zum Anfang. Am Ende steht „So hat es angefangen“.", k:"Rate, wie es angefangen hat.", i:{
  alltag:["Das aufgeräumte Kinderzimmer, rückwärts bis zum Chaos."],
  humor:["Dein perfektes Foto, rückwärts bis zu den 40 missglückten Versuchen."],
  beauty:["Fertiger Look, rückwärts bis zum Gesicht direkt nach dem Aufstehen."],
  kreativ:["Fertiges Bild, rückwärts bis zum leeren Blatt."],
  gaming:["Fertig eingerichtete Gaming-Ecke, rückwärts bis zum Kabelsalat."],
  wissen:["Volle Notizseite, rückwärts bis zum leeren Heft."],
  fitness:["Fertiges Essen für die Woche, rückwärts bis zum Einkauf."],
  liebe:["Gedeckter Tisch fürs Date, rückwärts bis zum leeren Tisch."],
  tiere:["Frisch gekämmtes Tier, rückwärts bis zum Fellknäuel."],
  reisen:["Gepackter Koffer, rückwärts bis zum Kleiderberg."] }},
{ f:"Eine Sache, drei Budgets", h:"Dasselbe Ziel mit 5 €, 20 € und 50 € (oder gratis, wenig, mehr). Ehrlich zeigen, ob sich mehr Geld lohnt.", k:"Die günstigste Version hat gewonnen. Fast.", i:{
  alltag:["Ein Kindergeburtstag-Tisch mit drei Budgets."],
  humor:["Ein Geschenk für jemanden, den du nicht leiden kannst, mit drei Budgets."],
  beauty:["Ein Abend-Look mit drei Budgets."],
  kreativ:["Eine Wanddeko mit drei Budgets."],
  gaming:["Licht für deine Streaming-Ecke mit drei Budgets."],
  wissen:["Einen Arbeitsplatz zum Lernen einrichten, drei Budgets."],
  fitness:["Ein Home-Workout-Set mit drei Budgets."],
  liebe:["Ein Date-Abend zu Hause mit drei Budgets."],
  tiere:["Ein Spielzeug für dein Tier: selbst gemacht, günstig, teuer. Welches nimmt es?"],
  reisen:["Ein Tagesausflug mit drei Budgets."] }},
{ f:"Aus Alt mach Neu", h:"Ein alter oder kaputter Gegenstand bekommt ein zweites Leben. Zeig ihn erst traurig, dann den Prozess, dann das Ergebnis.", i:{
  alltag:["Ein alter Stuhl wird zum Lieblingsplatz.","Fast wäre er im Müll gelandet."],
  humor:["Du verwandelst etwas völlig Nutzloses mit großem Ernst in noch etwas Nutzloseres.","Niemand hat danach gefragt."],
  beauty:["Ein altes T-Shirt wird zu einem neuen Oberteil.","Das war mal ein Schlafshirt."],
  kreativ:["Altes Glas wird zur Lampe oder Vase.","Das war mal ein Gurkenglas."],
  gaming:["Ein alter Karton wird zur Halterung für Controller oder Handy.","Kostet: nichts."],
  wissen:["Ein altes Notizbuch wird zum Planer für das neue Jahr.","Nicht wegwerfen. Umbauen."],
  fitness:["Wasserflaschen werden zu Gewichten.","Mein Fitnessstudio kostet 0 Euro."],
  liebe:["Alte Fotos werden zu einem kleinen Geschenk.","Er hat geweint. Ein bisschen."],
  tiere:["Ein alter Pulli wird zum Bett für dein Tier.","Er liebt es mehr als mich."],
  reisen:["Eine alte Landkarte wird zur Deko.","Alle Orte, an denen ich war."] }},
{ f:"Verwandlung mit nur einer Sache", h:"Eine einzige Änderung macht den großen Unterschied: ein Licht, ein Tuch, ein Möbel umstellen. Zeig vorher und nachher nebeneinander.", k:"Nur eine Sache geändert.", i:{
  alltag:["Ein Teppich verändert das ganze Wohnzimmer."],
  humor:["Eine Brille verwandelt dich in einen komplett anderen Menschen."],
  beauty:["Nur ein anderer Lippenstift für einen ganz anderen Look."],
  kreativ:["Nur ein anderer Hintergrund für dasselbe Foto."],
  gaming:["Nur ein LED-Streifen für eine ganz andere Stimmung."],
  wissen:["Nur eine andere Gewohnheit am Morgen."],
  fitness:["Nur die Haltung ändern: wie anders du aussiehst."],
  liebe:["Nur Kerzen und gedimmtes Licht in der Küche."],
  tiere:["Nur ein Halstuch für dein Tier."],
  reisen:["Nur eine andere Uhrzeit am selben Ort (Morgenlicht gegen Mittag)."] }}
]);
add("filmer",[
{ f:"Mein Morgen in 30 Sekunden", h:"Viele schnelle Schnitte von 1 bis 2 Sekunden, ehrlich und nicht perfekt. Am Ende ein Satz, wie es dir wirklich geht.", i:{
  alltag:["Dein Morgen mit Kindern oder Familie.","Um 7:30 Uhr bin ich schon müde."],
  humor:["Dein Morgen, aber alles geht kurz schief.","Ich hab heute schon dreimal verloren."],
  beauty:["Dein Morgen vom Bett bis zum fertigen Look.","Von Zombie zu Mensch in 30 Sekunden."],
  kreativ:["Dein Morgen mit 10 Minuten Hobby vor allem anderen.","Erst das, dann der Rest."],
  gaming:["Dein Morgen: Kaffee, Handy, Spiel-Update.","Das Update braucht länger als mein Frühstück."],
  wissen:["Dein Morgen mit 3 kleinen Gewohnheiten.","Diese drei Dinge ändern meinen Tag."],
  fitness:["Dein Morgen mit kurzer Bewegung.","Nur 5 Minuten. Jeden Tag."],
  liebe:["Euer Morgen zu zweit.","Wer zuerst aufsteht, macht Kaffee."],
  tiere:["Dein Morgen, bestimmt von deinem Tier.","Mein Wecker hat vier Pfoten."],
  reisen:["Dein Morgen an einem fremden Ort.","Aufwachen und nicht wissen, wo man ist."] }},
{ f:"Was ich diese Woche gelernt habe", h:"Am Ende der Woche: 3 Dinge, die du gelernt hast, mit kurzen Clips aus der Woche. Ehrlich, gern auch Kleinigkeiten.", k:"3 Dinge, die ich diese Woche gelernt habe.", i:{
  alltag:["Was dir die Woche mit der Familie gezeigt hat."],
  humor:["Die 3 peinlichsten Lektionen der Woche."],
  beauty:["3 Dinge, die du an deiner Routine geändert hast."],
  kreativ:["3 Dinge aus deinem neuesten Projekt."],
  gaming:["3 Dinge aus deinen Spielrunden."],
  wissen:["3 Dinge aus einem Buch, Podcast oder Gespräch."],
  fitness:["3 Dinge über deinen Körper."],
  liebe:["3 Dinge über euch als Paar oder über Freundschaft."],
  tiere:["3 Dinge, die dein Tier dir beigebracht hat."],
  reisen:["3 Dinge von einem Ausflug."] }},
{ f:"Ein Ort, der mir viel bedeutet", h:"Nimm deine Zuschauer mit an einen Ort und erzähl leise, warum er dir wichtig ist. Ruhige Bilder, nur deine Stimme.", i:{
  alltag:["Der Spielplatz, auf dem du selbst als Kind warst.","Hier hat alles angefangen."],
  humor:["Der Ort deiner peinlichsten Erinnerung.","Ich komme hier nie wieder vorbei, ohne rot zu werden."],
  beauty:["Der Friseur oder Laden, dem du seit Jahren treu bist.","Seit 12 Jahren nur hier."],
  kreativ:["Der Ort, an dem dir die besten Ideen kommen.","Hier denke ich am besten."],
  gaming:["Der Platz, an dem du streamst oder spielst.","Hier passiert alles."],
  wissen:["Eine Bibliothek, ein Café oder Park, in dem du nachdenkst.","Mein Denk-Ort."],
  fitness:["Deine Lieblings-Laufstrecke.","Diese Strecke hat mich verändert."],
  liebe:["Der Ort, an dem ihr euch zum ersten Mal getroffen habt.","Genau hier stand er."],
  tiere:["Der Lieblingsplatz deines Tieres.","Sein Ort. Nicht meiner."],
  reisen:["Ein Ort, zu dem du immer wieder zurückkehrst.","Ich komme jedes Jahr wieder."] }},
{ f:"Mein Tag in Zahlen", h:"Zähle beim Filmen: Kaffees, Schritte, Nachrichten, verlorene Socken. Jede Zahl groß ins Bild. Die letzte Zahl ist die lustigste.", k:"Mein Tag in Zahlen. Die letzte tut weh.", i:{
  alltag:["Wie oft „Mama!“ oder „Papa!“ gerufen wurde."],
  humor:["Wie oft du heute „Moment“ gesagt hast."],
  beauty:["Wie viele Outfits du probiert hast, bis eins passte."],
  kreativ:["Wie viele Entwürfe bis zum fertigen Stück."],
  gaming:["Wie viele Runden, Siege, Niederlagen."],
  wissen:["Wie viele Seiten gelesen, Aufgaben erledigt, Pausen gemacht."],
  fitness:["Schritte, Wasser, Treppen."],
  liebe:["Wie viele Nachrichten ihr euch geschrieben habt."],
  tiere:["Wie oft dein Tier etwas zu essen wollte."],
  reisen:["Kilometer, Fotos, verlaufen."] }}
]);
add("reagierer",[
{ f:"Ich reagiere auf meine eigenen Suchanfragen", h:"Zeig (erfundene oder echte, harmlose) Suchanfragen aus deinem Verlauf und reagiere ehrlich darauf. Keine privaten Daten zeigen.", k:"Meine Suchanfragen sollte niemand sehen.", i:{
  alltag:["Was du als Elternteil schon alles gegoogelt hast."],
  humor:["Die absurdesten Fragen, die du je gesucht hast."],
  beauty:["„Kann man Haare in 3 Tagen wachsen lassen?“"],
  kreativ:["Was du gesucht hast, bevor du dein Hobby verstanden hast."],
  gaming:["Was du gesucht hast, als du nicht weiterkamst."],
  wissen:["Die Fragen, die du dich nie laut zu fragen getraut hast."],
  fitness:["„Wie bekomme ich Muskeln ohne Sport?“"],
  liebe:["Was du nach dem ersten Date gesucht hast."],
  tiere:["Was du gesucht hast, als dein Tier etwas Komisches gemacht hat."],
  reisen:["Was du vor deiner ersten Reise allein gesucht hast."] }},
{ f:"Profi gegen Anfänger: ich bewerte beide", h:"Zeig zwei Versuche derselben Sache (einen von dir als Anfänger, einen gut gemacht) und bewerte sie wie in einer Jury.", i:{
  alltag:["Zwei Pausenbrote: deins und das von deiner Mama.","Die Jury ist sich einig."],
  humor:["Zwei Selfies: dein erstes und dein bestes.","Was ist hier passiert?"],
  beauty:["Zwei Lidstriche: dein erster und dein neuster.","Übung macht den Lidstrich."],
  kreativ:["Zwei Zeichnungen desselben Motivs, 1 Jahr Abstand.","Ein Jahr Unterschied."],
  gaming:["Zwei Runden: deine erste und deine beste.","Ich war so schlecht."],
  wissen:["Zwei Bewerbungen oder Texte: früher und heute.","Ich hab mich selbst nicht erkannt."],
  fitness:["Zwei Liegestütze: deine erste Woche und jetzt.","Das zählt nicht als Liegestütze."],
  liebe:["Zwei Liebesbriefe: Schulzeit und heute.","Mein 14-jähriges Ich war mutig."],
  tiere:["Zwei Fotos deines Tieres: dein erster Versuch und dein bestes.","Er hat sich nicht verändert. Ich schon."],
  reisen:["Zwei Reisevideos: dein erstes und dein neustes.","Bitte nicht das erste anschauen."] }},
{ f:"Ich lese die Bewertungen vor", h:"Echte oder typische Bewertungen (Restaurant, Produkt, Ort) vorlesen und darauf reagieren. Keine echten Namen zeigen.", k:"Die letzte Bewertung ist die beste.", i:{
  alltag:["Typische Bewertungen eines Spielplatzes oder Freizeitparks."],
  humor:["Die seltsamsten 1-Stern-Bewertungen für etwas völlig Normales."],
  beauty:["Bewertungen für ein Produkt, das du selbst hast."],
  kreativ:["Bewertungen für ein Bastel-Set, das du dann selbst testest."],
  gaming:["Bewertungen eines Spiels, das du liebst."],
  wissen:["Bewertungen für ein bekanntes Ratgeber-Buch."],
  fitness:["Bewertungen für ein Fitnessgerät, das in deiner Ecke steht."],
  liebe:["Typische Bewertungen eines „romantischen“ Restaurants."],
  tiere:["Bewertungen für ein Tierspielzeug, getestet von deinem Tier."],
  reisen:["Bewertungen eines Ortes, an dem du warst."] }},
{ f:"Meine ehrliche Meinung in 10 Sekunden", h:"Zuschauer schreiben Begriffe in die Kommentare, du gibst zu jedem in 10 Sekunden deine ehrliche Meinung. Erst ein Beispielvideo, dann Fortsetzung.", k:"Schreib mir ein Wort. Ich hab 10 Sekunden.", i:{
  alltag:["Meinungen zu Familien-Alltagsdingen: Elternabend, Brotdose, Hausaufgaben."],
  humor:["Meinungen zu Dingen, über die sich alle aufregen."],
  beauty:["Meinungen zu Beauty-Trends."],
  kreativ:["Meinungen zu Materialien und Techniken."],
  gaming:["Meinungen zu Spielen und Geräten."],
  wissen:["Meinungen zu bekannten Ratschlägen."],
  fitness:["Meinungen zu Sport-Mythen und Übungen."],
  liebe:["Meinungen zu Dating-Regeln."],
  tiere:["Meinungen zu Tier-Gewohnheiten."],
  reisen:["Meinungen zu Reisezielen und Reise-Regeln."] }}
]);
add("unsichtbar",[
{ f:"Der Bildschirm erzählt", h:"Du filmst nur deinen Handy- oder PC-Bildschirm (ohne private Daten). Eine Geschichte entsteht durch Tippen, Löschen, Suchen.", k:"Die Nachricht, die ich nie abgeschickt habe.", i:{
  alltag:["Eine Nachricht an die Familiengruppe, die immer wieder umgeschrieben wird."],
  humor:["Eine Antwort auf „Wer hat meinen Joghurt gegessen?“, fünfmal umgeschrieben."],
  beauty:["Ein Warenkorb, der immer voller und dann wieder leer wird."],
  kreativ:["Eine Notiz-App mit Ideen, die immer verrückter werden."],
  gaming:["Ein Chat mit dem Team vor einem wichtigen Spiel."],
  wissen:["Eine To-do-Liste, die sich im Laufe des Tages verändert."],
  fitness:["Ein Trainingsplan, der immer kürzer wird."],
  liebe:["„Hey“, gelöscht. „Hi“, gelöscht. Was schreibst du am Ende?"],
  tiere:["Die Suche „Ist das normal, dass meine Katze …?“"],
  reisen:["Die Suche nach einem Flug, Preis steigt und steigt."] }},
{ f:"Nur Füße und Schuhe", h:"Die Kamera zeigt nur Füße oder Schuhe. Die Geschichte entsteht durch, wohin sie gehen und wie sie sich bewegen.", i:{
  alltag:["Füße der ganzen Familie im Flur, alle wollen gleichzeitig los.","Wir sind spät. Wie immer."],
  humor:["Füße, die zu einem Tanz ansetzen und es sich dann anders überlegen.","Fast hätte ich getanzt."],
  beauty:["Ein Schuh-Outfit-Wechsel in 10 Sekunden.","Welches Paar ist es geworden?"],
  kreativ:["Füße neben Farbklecksen auf Papier, die ein Bild ergeben.","Gemalt mit den Füßen. Fast."],
  gaming:["Füße unterm Schreibtisch, die bei einem spannenden Spiel zappeln.","Meine Füße wissen, wie es steht."],
  wissen:["Füße, die jeden Tag ein Stück weiter gehen. Ein Weg, der wächst.","Jeden Tag ein Schritt."],
  fitness:["Füße beim Laufen auf verschiedenen Untergründen.","Ich bin heute über alles gelaufen."],
  liebe:["Zwei Paar Füße, die aufeinander zugehen.","So hat es angefangen."],
  tiere:["Deine Füße und die Pfoten deines Tieres im Gleichschritt.","Er läuft immer neben mir."],
  reisen:["Deine Füße an verschiedenen Orten, schnell geschnitten.","Meine Füße waren schon überall."] }},
{ f:"Die Hörgeschichte", h:"Fast schwarzes Bild oder ein ruhiges Standbild, nur Geräusche und deine Stimme erzählen. Text-Untertitel nicht vergessen.", k:"Mach den Ton an.", i:{
  alltag:["Die Geräusche eines Sonntagmorgens in deiner Wohnung."],
  humor:["Geräusche, bei denen jeder sofort weiß, was gerade passiert ist (Teller fällt, Stille)."],
  beauty:["Die Geräusche deiner Routine: Klicken, Sprühen, Bürsten."],
  kreativ:["Die Geräusche beim Malen, Nähen oder Basteln."],
  gaming:["Tastatur- und Controller-Geräusche einer spannenden Runde."],
  wissen:["Geräusche, die dich konzentriert machen."],
  fitness:["Atem, Schritte, Herzschlag nach dem Training."],
  liebe:["Geräusche eines gemeinsamen Abends: Kochen, Lachen, Gläser mit Saft."],
  tiere:["Die Geräusche, die dein Tier den ganzen Tag macht."],
  reisen:["Geräusche eines Bahnhofs, Strands oder Waldes."] }},
{ f:"Schatten erzählen", h:"Nur Schatten an der Wand: deine Hände, Gegenstände, Figuren. Mit einer Lampe von der Seite geht es sofort.", i:{
  alltag:["Schatten deiner Familie beim Abendessen.","Wir sind laut. Auch als Schatten."],
  humor:["Ein Schattenmonster, das sich als Kuscheltier entpuppt.","Erst gruselig. Dann nicht."],
  beauty:["Dein Schatten beim Haare-Machen, eine Frisur entsteht.","Die Frisur sieht man nur im Schatten."],
  kreativ:["Ein kleines Schattenspiel mit gebastelten Figuren.","Selbst gemacht aus Papier."],
  gaming:["Der Schatten deiner Hände beim Spielen auf der Wand.","Meine Hände kämpfen."],
  wissen:["Ein Schatten-Uhr-Experiment über den Tag.","So haben Menschen die Zeit gemessen."],
  fitness:["Dein Schatten bei Übungen. Ohne Gesicht, nur Form.","Mein Schatten trainiert mit."],
  liebe:["Zwei Schatten, die ein Herz formen.","Nur Schatten. Trotzdem echt."],
  tiere:["Der Schatten deines Tieres wirkt riesig.","In seinem Kopf ist er so groß."],
  reisen:["Dein Schatten an verschiedenen Orten.","Mein Schatten war schon überall."] }}
]);
})();

(()=>{ const W=window.LDA_VI.w, add=(t,xs)=>{ W[t]=(W[t]||[]).concat(xs); };
add("werbe",[
{ f:"Dinge, die ich nie wieder kaufe", h:"Ehrlich: 3 Dinge, die sich nicht gelohnt haben, und am Ende eins, das du jedem empfiehlst. Ehrlichkeit macht die Empfehlung glaubwürdig.", k:"Das kaufe ich nie wieder. Bis auf eins.", i:{
  alltag:["Haushaltshelfer, die nur rumliegen."],
  humor:["Die nutzlosesten Käufe deines Lebens."],
  beauty:["Produkte, die nicht gehalten haben, was sie versprochen haben."],
  kreativ:["Material, das sich nicht gelohnt hat."],
  gaming:["Zubehör, das du nie benutzt."],
  wissen:["Apps oder Kurse, die nichts gebracht haben."],
  fitness:["Fitnessgeräte, die jetzt Kleiderständer sind."],
  liebe:["Geschenke, die nicht gut ankamen."],
  tiere:["Tierspielzeug, das dein Tier ignoriert."],
  reisen:["Reise-Gadgets, die nur Platz wegnehmen."] }},
{ f:"Die Werbung, wie sie wirklich wäre", h:"Mach einen kurzen Werbespot, aber komplett ehrlich: was die Sache wirklich kann und was nicht. Keine echte Marke schlecht machen, eigene Dinge nehmen.", i:{
  alltag:["Ehrliche Werbung für eure Familienküche.","Willkommen in unserer Küche. Sie ist laut."],
  humor:["Ehrliche Werbung für dich selbst als Mitbewohner.","Ich esse dein Essen. Aber ich bin nett."],
  beauty:["Ehrliche Werbung für deinen Kulturbeutel.","Hier drin: 3 Haargummis und Hoffnung."],
  kreativ:["Ehrliche Werbung für deinen Bastelschrank.","Er schließt nicht mehr. Aber er ist bunt."],
  gaming:["Ehrliche Werbung für deinen alten PC.","Er macht Geräusche. Er läuft trotzdem."],
  wissen:["Ehrliche Werbung für deinen Kalender.","Alles drin. Nichts erledigt."],
  fitness:["Ehrliche Werbung für deine Sportschuhe.","Waren zweimal draußen. Sehen gut aus."],
  liebe:["Ehrliche Werbung für deinen Partner oder beste Freundin.","Nicht perfekt. Aber meins."],
  tiere:["Ehrliche Werbung für dein Haustier.","Kostet viel. Liebt dich trotzdem."],
  reisen:["Ehrliche Werbung für deinen Koffer.","Ein Rad fehlt. Er war trotzdem überall."] }},
{ f:"Ich teste die Behauptung auf der Packung", h:"Lies vor, was auf der Verpackung versprochen wird, und teste es vor der Kamera. Ehrliches Ergebnis am Ende.", k:"Steht drauf. Stimmt es?", i:{
  alltag:["„Fleckentferner in 5 Minuten“: getestet am Kinder-Shirt."],
  humor:["„Unzerbrechlich“: der übertriebene Test (sicher!)."],
  beauty:["„Hält 24 Stunden“: Make-up oder Lippenstift bis zum Abend."],
  kreativ:["„Wasserfest“: Stifte im Test."],
  gaming:["„Schnellladen“: von 0 bis 50 Prozent mit Stoppuhr."],
  wissen:["„In 7 Tagen lernen“: ein Lern-Programm im Test."],
  fitness:["„Mehr Energie“: Müsliriegel oder Frühstück im Selbsttest."],
  liebe:["„Für Paare“: ein Paar-Spiel oder -Buch im Test."],
  tiere:["„Lieblingssnack für Katzen“: deine Katze entscheidet."],
  reisen:["„Faltet sich ganz klein“: Reise-Kissen oder Jacke im Test."] }},
{ f:"Ein Produkt, 5 Arten es zu benutzen", h:"Eine Sache, die du hast, und 5 Arten, sie zu nutzen. Die letzte ist überraschend.", k:"Nummer 5 kannte ich auch nicht.", i:{
  alltag:["Eine Brotdose: 5 Einsätze im Familienalltag."],
  humor:["Ein Kochlöffel: 5 Einsätze, die nichts mit Kochen zu tun haben."],
  beauty:["Ein Seidentuch: 5 Arten, es zu tragen."],
  kreativ:["Washi-Tape: 5 Ideen."],
  gaming:["Eine Handyhalterung: 5 Einsätze."],
  wissen:["Ein Notizbuch: 5 Methoden, es zu nutzen."],
  fitness:["Ein Handtuch: 5 Übungen damit."],
  liebe:["Ein Glas: 5 Ideen für Geschenke darin."],
  tiere:["Eine Klopapierrolle: 5 Spielideen für dein Tier."],
  reisen:["Ein großes Tuch: 5 Einsätze auf Reisen."] }}
]);
add("ki",[
{ f:"Ich lasse die KI meinen Tag malen", h:"Erzähl der KI deinen Tag in 3 Sätzen und zeig die Bilder, die entstehen. Danach zeigst du, wie es wirklich aussah.", k:"So sieht die KI meinen Tag. Und so war er wirklich.", i:{
  alltag:["Dein Familienmorgen als Ritterfilm."],
  humor:["Dein Montag als Katastrophenfilm."],
  beauty:["Deine Morgenroutine als Märchen."],
  kreativ:["Dein Atelier oder Bastelplatz als Fantasy-Welt."],
  gaming:["Deine Spielrunde als Kinoplakat."],
  wissen:["Dein Lerntag als Heldenreise."],
  fitness:["Dein Training als Superhelden-Film."],
  liebe:["Euer Abend als alter Liebesfilm."],
  tiere:["Ein Tag deines Tieres als Abenteuerfilm."],
  reisen:["Deine letzte Reise im Stil eines alten Gemäldes."] }},
{ f:"KI erfindet, ich spiele es nach", h:"Lass die KI eine kurze Szene schreiben und spiel sie nach. Text-Hook: „Die KI hat das geschrieben, ich musste es spielen.“", i:{
  alltag:["Eine Szene über ein Familienfrühstück.","Die KI kennt meine Familie zu gut."],
  humor:["Die dramatischste Szene über einen verlorenen Socken.","Die KI hat übertrieben."],
  beauty:["Ein Werbespot für deine Haarbürste.","Die KI hält sie für eine Heldin."],
  kreativ:["Ein Gedicht über deinen Pinsel, vorgetragen.","Mein Pinsel hat jetzt ein Gedicht."],
  gaming:["Eine Siegesrede nach einem verlorenen Spiel.","Ich hab verloren. Die KI sieht das anders."],
  wissen:["Ein Motivations-Monolog, so ernst wie möglich vorgetragen.","Die KI glaubt an mich."],
  fitness:["Eine Trainer-Ansprache vor einem Spaziergang.","Es ist nur ein Spaziergang."],
  liebe:["Ein Liebesbrief an dein Lieblingsessen.","Die KI hat Gefühle für Nudeln."],
  tiere:["Ein Monolog deines Tieres über dich.","So sieht mich mein Hund laut KI."],
  reisen:["Eine Reisedoku über deinen Weg zum Supermarkt.","Eine Expedition. Zum Supermarkt."] }},
{ f:"Ich und mein KI-Zwilling", h:"Lass die KI ein Bild von dir in einer anderen Welt erstellen (eigenes Foto, nicht von anderen). Zeig dich echt daneben und frag, welches Leben besser wäre.", k:"Welches Leben nehme ich?", i:{
  alltag:["Du als Mama oder Papa im Jahr 1800."],
  humor:["Du als Statue in einem Museum."],
  beauty:["Du in 5 Jahrzehnten Mode."],
  kreativ:["Du als berühmte Künstlerin im Atelier."],
  gaming:["Du als Figur in deinem Lieblingsspiel."],
  wissen:["Du als Professorin in einer alten Bibliothek."],
  fitness:["Du als Olympia-Athletin."],
  liebe:["Ihr als Paar in einem alten Film."],
  tiere:["Dein Tier als König oder Königin."],
  reisen:["Du in 5 Ländern, die du noch sehen willst."] }},
{ f:"Die KI rät, wer ich bin", h:"Gib der KI 3 Hinweise über dich (ohne Namen) und lass sie raten, was du beruflich oder privat machst. Reagiere auf die Antwort.", i:{
  alltag:["3 Dinge aus deinem Alltag, die KI rät deinen Beruf.","Sie lag so falsch."],
  humor:["Die KI soll deinen Charakter aus deinem Kühlschrank erraten.","Mein Kühlschrank verrät alles."],
  beauty:["Die KI rät deinen Stil aus 3 Lieblingsfarben.","Ziemlich nah dran."],
  kreativ:["Die KI rät dein Hobby aus deinem Schreibtisch.","Sie hat es fast."],
  gaming:["Die KI rät dein Lieblingsspiel aus 3 Hinweisen.","Daneben. Aber cool."],
  wissen:["Die KI rät, was du gerade lernst.","Ich bin beeindruckt."],
  fitness:["Die KI rät deinen Sport aus deinem Wochenplan.","Sie dachte, ich sei Profi."],
  liebe:["Die KI rät, wie ihr euch kennengelernt habt.","Die Wahrheit ist noch besser."],
  tiere:["Die KI rät, was für ein Tier du hast.","Sie hat es nicht geglaubt."],
  reisen:["Die KI rät, wo du zuletzt warst.","Nicht mal ansatzweise."] }}
]);
add("clipper",[
{ f:"Der Moment, in dem der Chat recht hatte", h:"Schneid den Moment aus deinem Live, in dem der Chat etwas vorhergesagt hat und es dann passiert ist. Zuschauer fühlen sich gesehen.", k:"Der Chat hat es gewusst.", i:{
  alltag:["Der Chat sagt, dass gleich jemand aus der Familie reinkommt. Zack, die Tür geht auf."],
  humor:["Der Chat warnt dich, und du machst es trotzdem."],
  beauty:["Der Chat sagt dir, dass etwas am Look nicht stimmt."],
  kreativ:["Der Chat hat den richtigen Tipp für dein Werk."],
  gaming:["Der Chat sieht den Gegner vor dir."],
  wissen:["Der Chat kennt die Antwort vor dir."],
  fitness:["Der Chat zählt mit und erwischt dich beim Schummeln."],
  liebe:["Der Chat hat zu einer Frage die richtige Meinung."],
  tiere:["Der Chat sieht, dass dein Tier hinter dir etwas klaut."],
  reisen:["Der Chat kennt den Ort, an dem du gerade bist."] }},
{ f:"Die Frage, über die alle diskutiert haben", h:"Nimm eine Frage aus deinem Live, über die der Chat lange gestritten hat. Clip mit der Frage oben, frag in der Beschreibung: „Und was sagst du?“", i:{
  alltag:["Nudeln mit Ketchup: Ja oder nein?","Mein Chat hat sich gestritten."],
  humor:["Ist ein Hotdog ein Sandwich?","Die wichtigste Frage der Welt."],
  beauty:["Make-up im Bett oder am Spiegel?","Diese Diskussion hörte nie auf."],
  kreativ:["Erst Skizze oder direkt Farbe?","Mein Chat hatte Meinungen."],
  gaming:["Das beste Spiel aller Zeiten.","Diese Frage hat meinen Chat gespalten."],
  wissen:["Früh aufstehen oder lange wach bleiben?","Mein Chat ist sich nicht einig."],
  fitness:["Sport morgens oder abends?","Die große Frage im Live."],
  liebe:["Wer muss zuerst schreiben?","So viele Meinungen in einem Live."],
  tiere:["Hund oder Katze?","Ich bereue, dass ich gefragt habe."],
  reisen:["Strand oder Berge?","Mein Chat hat entschieden. Nicht wirklich."] }},
{ f:"Mein schönster Zuschauer-Moment", h:"Ein Moment, in dem ein Zuschauer etwas Liebes geschrieben oder gemacht hat. Kein Name, nur den Moment zeigen. Ohne um Geschenke zu bitten.", k:"Deshalb mache ich Lives.", i:{
  alltag:["Ein Zuschauer erzählt, dass dein Live ihm beim Abendessen Gesellschaft leistet."],
  humor:["Der Chat bringt dich so zum Lachen, dass du nicht weitermachen kannst."],
  beauty:["Jemand traut sich nach deinem Tipp etwas Neues."],
  kreativ:["Jemand schickt dir ein Bild, das er nach deinem Live gemalt hat."],
  gaming:["Der Chat feiert mit dir einen Sieg nach langer Pechsträhne."],
  wissen:["Jemand schreibt, dass ihm dein Tipp geholfen hat."],
  fitness:["Der Chat trainiert mit und schreibt, wer durchgehalten hat."],
  liebe:["Eine liebe Nachricht aus dem Chat, die dich berührt hat."],
  tiere:["Der Chat begrüßt dein Tier wie einen Star."],
  reisen:["Jemand aus dem Chat erkennt den Ort, an dem du bist."] }},
{ f:"Live-Moment mit Text erklärt", h:"Ein kurzer, lustiger oder spannender Live-Moment, aber für alle, die nicht dabei waren: Text oben erklärt in einem Satz, was vorher passiert ist.", i:{
  alltag:["Der Moment, in dem dein Kind live ins Bild läuft.","Kurz vorher hatte ich gesagt: „Ich bin allein.“"],
  humor:["Der Moment, in dem du dich vor Lachen verschluckst.","Ich wollte nur kurz was trinken."],
  beauty:["Der Moment, in dem live etwas schiefgeht.","Es lief so gut. Bis hierhin."],
  kreativ:["Der Moment, in dem das Werk fertig wird.","2 Stunden Live für diese Sekunde."],
  gaming:["Der knappste Sieg oder die dümmste Niederlage.","Ich hatte schon gejubelt."],
  wissen:["Der Moment, in dem du live etwas gelernt hast.","Ich wusste es wirklich nicht."],
  fitness:["Der Moment, in dem du live aufgeben wolltest.","Und dann kam der Chat."],
  liebe:["Der Moment, in dem jemand live etwas Süßes gesagt hat.","Ich war nicht vorbereitet."],
  tiere:["Der Moment, in dem dein Tier das Live übernimmt.","Ab hier war es sein Live."],
  reisen:["Der Moment, in dem live etwas Unerwartetes passiert.","Draußen live. Was soll schon passieren?"] }}
]);
add("selbstversuch",[
{ f:"Ich lebe einen Tag wie …", h:"Einen Tag lang nach den Regeln einer anderen Person oder Zeit leben. Zeig Morgen, Mittag, Abend und dein ehrliches Fazit.", k:"Einen Tag lang. Mehr schaffe ich nicht.", i:{
  alltag:["… meine Oma: früh aufstehen, alles selbst machen."],
  humor:["… ein Influencer, der alles filmt."],
  beauty:["… eine Person aus den 90ern (Look, Musik aus der Commercial Music Library)."],
  kreativ:["… eine Künstlerin, die jede Stunde etwas erschafft."],
  gaming:["… ein Profi-Gamer mit festem Trainingsplan."],
  wissen:["… ein Mensch ohne Handy."],
  fitness:["… ein Sportler mit seinem Ess- und Trainingsplan."],
  liebe:["… ein Paar aus den 50ern (Briefe statt Nachrichten)."],
  tiere:["… mein Haustier (schlafen, essen, beobachten)."],
  reisen:["… ein Tourist in meiner eigenen Stadt."] }},
{ f:"Ich mache es eine Woche lang falsch herum", h:"Eine Gewohnheit eine Woche lang umdrehen: andere Hand, andere Reihenfolge, anderer Weg. Täglich kurzer Clip, am Ende das Fazit.", i:{
  alltag:["Eine Woche lang mit der anderen Hand Zähne putzen.","Tag 1 war ein Unfall."],
  humor:["Eine Woche lang alles rückwärts sagen, wenn jemand „Hallo“ sagt.","Meine Familie redet nicht mehr mit mir."],
  beauty:["Eine Woche lang Make-up mit der anderen Hand.","Tag 3 war am schlimmsten."],
  kreativ:["Eine Woche lang mit der anderen Hand zeichnen.","Das Ergebnis überrascht."],
  gaming:["Eine Woche lang mit umgedrehter Steuerung spielen.","Ich war noch nie so schlecht."],
  wissen:["Eine Woche lang den Tag mit dem Schwierigsten beginnen.","Es hat mein Leben verändert. Ein bisschen."],
  fitness:["Eine Woche lang Training morgens statt abends.","Ich hätte es nie gedacht."],
  liebe:["Eine Woche lang die Rollen im Haushalt tauschen.","Wir haben viel gelernt."],
  tiere:["Eine Woche lang einen neuen Gassi-Weg.","Er war nicht einverstanden."],
  reisen:["Eine Woche lang jeden Tag einen anderen Weg zur Arbeit.","Ich kenne meine Stadt nicht."] }},
{ f:"Ich frage 3 Menschen um Rat und mache, was sie sagen", h:"Stell Familie, Freunden oder dem Chat dieselbe Frage und setz alle 3 Ratschläge um. Am Ende: Welcher war der beste?", k:"3 Ratschläge. Nur einer hat funktioniert.", i:{
  alltag:["Wie bekomme ich mein Kind ins Bett?"],
  humor:["Wie werde ich lustiger?"],
  beauty:["Welche Frisur soll ich heute tragen?"],
  kreativ:["Was soll ich als Nächstes malen oder basteln?"],
  gaming:["Wie gewinne ich endlich gegen meinen Bruder oder meine Freundin?"],
  wissen:["Wie lerne ich besser?"],
  fitness:["Wie halte ich durch?"],
  liebe:["Was schenke ich meinem Schatz?"],
  tiere:["Wie bringe ich meinem Tier einen Trick bei?"],
  reisen:["Wohin soll mein nächster Ausflug gehen?"] }},
{ f:"30 Tage, 1 Minute am Tag", h:"Jeden Tag eine Minute für etwas Neues. Hier zeigst du Tag 1 gegen Tag 30 (oder kündigst an, dass du startest, und postest danach Updates).", i:{
  alltag:["Jeden Tag eine Minute aufräumen.","Eine Minute. Mehr nicht."],
  humor:["Jeden Tag eine Minute einen neuen Witz lernen.","Tag 1 war nicht lustig."],
  beauty:["Jeden Tag eine Minute eine neue Flechtfrisur üben.","Tag 1 gegen Tag 30."],
  kreativ:["Jeden Tag eine Minute zeichnen.","Nur eine Minute. Schau dir Tag 30 an."],
  gaming:["Jeden Tag eine Minute ein neues Spiel testen.","30 Spiele in 30 Tagen."],
  wissen:["Jeden Tag eine Minute eine neue Sprache.","Kann ich nach 30 Tagen etwas sagen?"],
  fitness:["Jeden Tag eine Minute Plank.","Tag 1: 12 Sekunden."],
  liebe:["Jeden Tag eine Minute nur zuhören, ohne Handy.","Diese Minute hat viel verändert."],
  tiere:["Jeden Tag eine Minute Training mit deinem Tier.","Ob er es nach 30 Tagen kann?"],
  reisen:["Jeden Tag eine Minute einen neuen Ort in deiner Nähe.","30 Orte, alle nah."] }}
]);
})();

(()=>{ const W=window.LDA_VI.w, add=(t,xs)=>{ W[t]=(W[t]||[]).concat(xs); };
add("interviewer",[
{ f:"Was würdest du deinem 15-jährigen Ich sagen?", h:"Stell diese eine Frage an mehrere Menschen (Familie, Freunde, Kollegen; fragen, ob sie gefilmt werden dürfen). Kurze Antworten hintereinander.", k:"Die letzte Antwort hat mich erwischt.", i:{
  alltag:["Frag Eltern aus deinem Umfeld."],
  humor:["Sammle die lustigsten Antworten."],
  beauty:["Frag nach Beauty-Fehlern von früher."],
  kreativ:["Frag Menschen, die ein Hobby haben."],
  gaming:["Frag Gamer, welches Spiel sie früher hätten spielen sollen."],
  wissen:["Frag nach dem wichtigsten Rat."],
  fitness:["Frag nach Sport und Gesundheit."],
  liebe:["Frag nach Liebe und erstem Freund oder erster Freundin."],
  tiere:["Frag Tierbesitzer, was sie früher über Tiere nicht wussten."],
  reisen:["Frag, welche Reise sie früher hätten machen sollen."] }},
{ f:"Ich interviewe einen Gegenstand", h:"Du stellst einem Gegenstand ernsthafte Fragen. Die Antworten gibst du selbst mit verstellter Stimme oder als Text.", i:{
  alltag:["Interview mit der Waschmaschine über eure Familie.","Sie hat viel gesehen."],
  humor:["Interview mit dem einzelnen Socken.","Wo ist dein Partner?"],
  beauty:["Interview mit deinem Spiegel.","Er sagt endlich die Wahrheit."],
  kreativ:["Interview mit dem leeren Blatt.","Es hat Angst vor mir."],
  gaming:["Interview mit deinem Controller nach einer Niederlage.","Er gibt mir die Schuld."],
  wissen:["Interview mit deinem Wecker.","Warum er mich so hasst."],
  fitness:["Interview mit der Hantel, die nie benutzt wird.","Sie ist sehr einsam."],
  liebe:["Interview mit dem Sofa über eure Abende.","Es kennt alle Geheimnisse."],
  tiere:["Interview mit dem Lieblingsspielzeug deines Tieres.","Es hat viel durchgemacht."],
  reisen:["Interview mit deinem Koffer nach dem Urlaub.","Er will nie wieder verreisen."] }},
{ f:"Eine Frage, zwei Generationen", h:"Stell einer jüngeren und einer älteren Person dieselbe Frage und schneide die Antworten nebeneinander.", k:"Gleiche Frage. Ganz andere Welt.", i:{
  alltag:["Was ist das Wichtigste in einer Familie?"],
  humor:["Was ist peinlich?"],
  beauty:["Was ist schön?"],
  kreativ:["Was ist Kunst?"],
  gaming:["Was war das erste Spiel, das du gespielt hast?"],
  wissen:["Was ist Erfolg?"],
  fitness:["Was hältst du gesund?"],
  liebe:["Woran merkt man, dass es Liebe ist?"],
  tiere:["Was war dein erstes Haustier?"],
  reisen:["Wohin ging deine erste große Reise?"] }},
{ f:"Der Chat stellt die Fragen", h:"Sammle Fragen aus deinem Live oder den Kommentaren und stell sie jemandem aus deinem Leben (der einverstanden ist). Zuschauer sehen, dass ihre Frage zählt.", i:{
  alltag:["Der Chat fragt deine Mama oder deinen Papa.","Ihr wolltet es wissen."],
  humor:["Der Chat stellt die seltsamsten Fragen an deine beste Freundin.","Ich entschuldige mich für meinen Chat."],
  beauty:["Der Chat fragt deine Friseurin.","Eure Fragen, ihre Antworten."],
  kreativ:["Der Chat fragt jemanden, der dasselbe Hobby hat.","Ihr habt gefragt. Er antwortet."],
  gaming:["Der Chat fragt deinen Lieblings-Mitspieler.","Er hat nicht gewusst, worauf er sich einlässt."],
  wissen:["Der Chat fragt jemanden mit einem spannenden Beruf.","Eure Fragen an einen echten Profi."],
  fitness:["Der Chat fragt jemanden, der viel Sport macht.","Die ehrlichsten Antworten."],
  liebe:["Der Chat fragt deinen Partner.","Er wusste nicht, was kommt."],
  tiere:["Der Chat fragt dein Tier (und du antwortest für es).","Er hat sich Zeit gelassen."],
  reisen:["Der Chat fragt jemanden, der viel gereist ist.","Eure Fragen an eine Weltenbummlerin."] }}
]);
add("performer",[
{ f:"Ein Lied, drei Stimmungen", h:"Ein kurzes Stück (gesungen, gespielt, getanzt) in drei Stimmungen: fröhlich, traurig, dramatisch. Nur eigene Musik oder Commercial Music Library.", k:"Welche Version ist deine?", i:{
  alltag:["„Zähne putzen!“ als fröhliches, trauriges und dramatisches Lied."],
  humor:["Der Einkaufszettel als Oper, Schlager und Ballade."],
  beauty:["Deine Routine als Musical in drei Stimmungen."],
  kreativ:["Ein selbst geschriebener Vierzeiler in drei Stimmungen."],
  gaming:["Ein Spiel-Moment, nachgespielt in drei Stimmungen."],
  wissen:["Eine Lernregel als Lied in drei Stimmungen."],
  fitness:["Eine Übung in drei Stimmungen (fröhlich hüpfen, traurig, dramatisch)."],
  liebe:["Ein Liebes-Satz in drei Stimmungen."],
  tiere:["Ein Lied für dein Tier in drei Stimmungen."],
  reisen:["Ein Satz über Urlaub in drei Stimmungen."] }},
{ f:"Talent mit Hindernis", h:"Zeig dein Talent, aber mit einer Erschwernis: mit Handschuhen, beim Balancieren, mit einer Hand. Je schwerer, desto mehr Respekt.", i:{
  alltag:["Ein Gericht kochen, während das Kind auf dem Arm ist.","Mit einer Hand. Die andere ist besetzt."],
  humor:["Dein Talent, während jemand dich zum Lachen bringen will.","Nicht lachen. Bitte."],
  beauty:["Eine Frisur mit Handschuhen.","Mit Winterhandschuhen."],
  kreativ:["Zeichnen mit dem Stift im Mund oder mit Augenbinde.","Ich sehe nichts. Und trotzdem."],
  gaming:["Ein Level mit einer Hand.","Die andere Hand bleibt auf dem Rücken."],
  wissen:["Rechnen oder Fakten aufsagen, während du auf einem Bein stehst.","Gleichgewicht und Gehirn."],
  fitness:["Eine Übung mit einem Glas Wasser auf dem Kopf.","Kein Tropfen darf fallen."],
  liebe:["Ein Kompliment in 5 Sprachen in 10 Sekunden.","Für dich. In 5 Sprachen."],
  tiere:["Ein Trick mit deinem Tier, während etwas Spannendes daneben passiert.","Wird er sich konzentrieren?"],
  reisen:["Dein Talent an einem wackligen Ort (Bahn, Boot).","Mit Wackeln."] }},
{ f:"Ich lerne es von euch", h:"Zeig etwas, das du noch NICHT kannst, und frag die Zuschauer nach Tipps. Im nächsten Video zeigst du, ob ihre Tipps geholfen haben.", k:"Ich kann es nicht. Hilf mir.", i:{
  alltag:["Ein Familienrezept, das bei dir nie gelingt."],
  humor:["Ein Zungenbrecher, an dem du scheiterst."],
  beauty:["Eine Frisur, die nie hält."],
  kreativ:["Eine Technik, die bei dir nicht klappt."],
  gaming:["Ein Level, an dem du hängst."],
  wissen:["Eine Sprache, an der du verzweifelst."],
  fitness:["Eine Übung, die du nicht schaffst."],
  liebe:["Ein Paar-Tanz, den ihr nicht hinbekommt."],
  tiere:["Ein Trick, den dein Tier ignoriert."],
  reisen:["Ein Satz in der Sprache deines Traumziels."] }},
{ f:"Mein Talent in einem Satz erklärt", h:"Zeig dein Talent und erkläre in nur einem Satz den wichtigsten Trick dahinter. Kurz, klar, zum Nachmachen.", i:{
  alltag:["Der Trick, wie du Kinder in 1 Minute zum Lachen bringst.","Ein Satz. Ein Trick."],
  humor:["Der Trick hinter deinem besten Gesichtsausdruck.","So geht mein berühmtes Gesicht."],
  beauty:["Der eine Trick für deine Lieblingsfrisur.","Nur ein Trick. Mehr brauchst du nicht."],
  kreativ:["Der eine Trick, der deine Bilder besser macht.","Das hat alles verändert."],
  gaming:["Der eine Trick, der dir Runden gewinnt.","Ein Trick, viele Siege."],
  wissen:["Der eine Trick, mit dem du dir alles merkst.","So merke ich mir alles."],
  fitness:["Der eine Trick für mehr Ausdauer.","Ein Satz, mehr Puste."],
  liebe:["Der eine Trick für ein gutes Gespräch.","Damit fühlt sich jeder gehört."],
  tiere:["Der eine Trick, wie dein Tier auf dich hört.","Er hört. Meistens."],
  reisen:["Der eine Trick fürs Packen.","So passt alles rein."] }}
]);
add("mutmacher",[
{ f:"Du musst heute nicht …", h:"Ein Satz am Anfang („Du musst heute nicht alles schaffen“), dann 3 kleine Dinge, die reichen. Ruhige Stimme, Blick in die Kamera.", k:"Du musst heute nicht alles schaffen.", i:{
  alltag:["… der perfekte Elternteil sein."],
  humor:["… lustig sein, wenn dir nicht danach ist."],
  beauty:["… perfekt aussehen."],
  kreativ:["… etwas Großes erschaffen."],
  gaming:["… jede Runde gewinnen."],
  wissen:["… alles verstehen."],
  fitness:["… das volle Training schaffen."],
  liebe:["… immer stark sein."],
  tiere:["… alles richtig machen, dein Tier liebt dich trotzdem."],
  reisen:["… weit weg fahren, um Neues zu erleben."] }},
{ f:"Die Nachricht, die ich bekommen habe", h:"Lies eine liebe Nachricht vor, die dir mal jemand geschrieben hat (ohne Namen), und sag, was sie dir bedeutet hat. Frag: „Wem würdest du so eine Nachricht schicken?“", i:{
  alltag:["Eine Nachricht von deinem Kind oder deinen Eltern.","Ich hebe sie für immer auf."],
  humor:["Eine Nachricht, die dich an einem schlechten Tag zum Lachen gebracht hat.","Genau zur richtigen Zeit."],
  beauty:["Ein Kompliment, das du nie vergessen hast.","Ein Satz. Jahre später noch da."],
  kreativ:["Eine Nachricht von jemandem, der dein Werk mochte.","Deshalb mache ich weiter."],
  gaming:["Eine Nachricht von einem Mitspieler nach einem schweren Spiel.","Er wusste nicht, wie viel das bedeutet."],
  wissen:["Ein Satz von einem Lehrer oder Chef.","Er hat an mich geglaubt."],
  fitness:["Eine Nachricht, als du aufgeben wolltest.","Sie kam genau rechtzeitig."],
  liebe:["Eine Nachricht von einer Freundin in einer schweren Zeit.","Sie hat mich gerettet."],
  tiere:["Eine Nachricht vom Tierarzt oder Tierheim.","Danach hat sich alles geändert."],
  reisen:["Eine Nachricht von jemandem, den du auf Reisen getroffen hast.","Wir haben uns nie wieder gesehen."] }},
{ f:"3 Dinge, die ich mir selbst verzeihe", h:"Ehrlich und kurz: 3 Dinge, die du dir verzeihst. Am Ende: „Was verzeihst du dir heute?“ Bringt viele ehrliche Kommentare.", k:"Heute verzeihe ich mir das.", i:{
  alltag:["Dinge aus dem Familienalltag, die nicht perfekt laufen."],
  humor:["Peinliche Momente, über die du heute lachst."],
  beauty:["Dinge an deinem Aussehen, mit denen du Frieden schließt."],
  kreativ:["Projekte, die du nie beendet hast."],
  gaming:["Niederlagen, über die du dich zu sehr geärgert hast."],
  wissen:["Pläne, die nicht geklappt haben."],
  fitness:["Trainingspausen und schlechte Tage."],
  liebe:["Dinge aus alten Beziehungen."],
  tiere:["Momente, in denen du ungeduldig mit deinem Tier warst."],
  reisen:["Reisen, die du dich nicht getraut hast."] }},
{ f:"Ein Mutmacher für morgen früh", h:"Nimm abends ein kurzes Video auf für alle, die es morgen früh brauchen. „Falls du das morgens siehst: …“", i:{
  alltag:["Für alle, die morgen einen vollen Familientag haben.","Falls du das morgens siehst: Du schaffst das."],
  humor:["Für alle, die morgen früh einen Lacher brauchen.","Ein Witz für deinen Morgen."],
  beauty:["Für alle, die sich morgen früh nicht schön finden.","Bevor du in den Spiegel schaust."],
  kreativ:["Für alle, die morgen etwas Neues anfangen.","Fang einfach an."],
  gaming:["Für alle, die morgen ein wichtiges Spiel haben.","Du bist bereit."],
  wissen:["Für alle, die morgen eine Prüfung haben.","Du weißt mehr, als du denkst."],
  fitness:["Für alle, die morgen trainieren wollen.","Steh auf. Ich glaub an dich."],
  liebe:["Für alle, die morgen etwas Schweres sagen müssen.","Es wird leichter, wenn es raus ist."],
  tiere:["Für alle, die morgen mit ihrem Tier zum Tierarzt müssen.","Ihr schafft das zusammen."],
  reisen:["Für alle, die morgen zum ersten Mal allein verreisen.","Du wirst es lieben."] }}
]);
add("aesthet",[
{ f:"Eine Minute ohne Worte", h:"Ein ruhiger Moment, eine Minute lang, kaum Schnitte. Nur echte Geräusche. Text-Hook: „Atme kurz mit mir.“", k:"Atme kurz mit mir.", i:{
  alltag:["Tee wird aufgegossen, Dampf steigt auf."], humor:["Ein Kuchen, der ganz langsam einsinkt (mit kleinem Augenzwinkern am Ende)."], beauty:["Haare, die langsam gebürstet werden."], kreativ:["Farbe, die sich langsam im Wasser verteilt."],
  gaming:["Regen am Fenster neben dem Bildschirm."], wissen:["Seiten, die im Wind umblättern."], fitness:["Morgennebel auf deiner Laufstrecke."], liebe:["Zwei Hände um eine warme Tasse."],
  tiere:["Dein Tier, das ganz langsam einschläft."], reisen:["Wellen oder Bäume im Wind."] }},
{ f:"Licht im Laufe des Tages", h:"Filme denselben Ort zu 4 Uhrzeiten: morgens, mittags, abends, nachts. Gleicher Ausschnitt, nur das Licht ändert sich.", k:"Gleicher Ort. 4 Uhrzeiten.", i:{
  alltag:["Dein Küchentisch."], humor:["Dein Bett, das immer chaotischer wird."], beauty:["Dein Schminkplatz."], kreativ:["Dein Bastel- oder Malplatz."],
  gaming:["Deine Gaming-Ecke."], wissen:["Dein Schreibtisch."], fitness:["Dein Trainingsplatz."], liebe:["Euer Sofa."],
  tiere:["Der Schlafplatz deines Tieres."], reisen:["Der Blick aus deinem Fenster."] }},
{ f:"Von nah nach fern", h:"Start ganz nah an einem Detail, dann langsam Schritt für Schritt weiter weg, bis man alles sieht. Die Auflösung ist die Überraschung.", i:{
  alltag:["Erst ein Krümel, am Ende der ganze Frühstückstisch.","Rate, was das ist."],
  humor:["Erst ein schönes Detail, am Ende das totale Chaos.","Von nah sah es gut aus."],
  beauty:["Erst eine Wimper, am Ende das ganze Gesicht.","Ganz nah dran."],
  kreativ:["Erst ein Pinselstrich, am Ende das ganze Bild.","Ein Strich von hunderten."],
  gaming:["Erst ein Pixel, am Ende der ganze Bildschirm.","Rate das Spiel."],
  wissen:["Erst ein Buchstabe, am Ende die ganze Bücherwand.","Alles fängt mit einem Buchstaben an."],
  fitness:["Erst ein Schnürsenkel, am Ende du auf der Laufstrecke.","Startklar."],
  liebe:["Erst zwei Hände, am Ende ihr beide.","Das sind wir."],
  tiere:["Erst eine Pfote, am Ende dein ganzes Tier.","Rate, wem die gehört."],
  reisen:["Erst ein Stein, am Ende die ganze Landschaft.","Ein Stein. Und das hier."] }},
{ f:"Meine Woche in Farben", h:"Jeder Wochentag bekommt eine Farbe, du sammelst kurze Clips in dieser Farbe. Am Ende alle 7 hintereinander.", k:"Meine Woche in 7 Farben.", i:{
  alltag:["Familienmomente in Farben."], humor:["Absurde Funde in Farben."], beauty:["Outfits oder Nägel in Farben."], kreativ:["Werke oder Materialien in Farben."],
  gaming:["Spiel-Momente oder Licht in Farben."], wissen:["Notizen und Bücher in Farben."], fitness:["Essen und Training in Farben."], liebe:["Kleine Paar-Momente in Farben."],
  tiere:["Dein Tier mit Dingen in Farben."], reisen:["Orte in deiner Umgebung in Farben."] }}
]);
})();

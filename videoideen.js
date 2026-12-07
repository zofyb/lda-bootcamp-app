/* LIVEdream Academy – Videoidee der Woche
   Jede Woche wählt der Creator Video-Typ UND Nische und bekommt genau eine Idee für diese Kombination.
   Aufbau: VI.w[typ] = Liste von Wochen-Formaten. Jedes Format: f = Titel, h = So geht's, k = Hook für alle (optional),
   i = { nische: [Idee, Hook (optional)] }. Die Woche zählt ab Montag, 14.12.2026 (Woche 0).
   Nachschub: monatlich am 20. werden neue Formate hinten angehängt (geplante Aufgabe). Nie Alkohol, Rauchen, Glücksspiel.
   Musik: nur Sounds mit "Approved for business use" (TikTok Creative Center) oder eigener Ton. */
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

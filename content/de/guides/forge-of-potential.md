# Schmiede des Potenzials

**Was macht die Schmiede des Potenzials, und wie stehen die Chancen?** Sie wertet Ausrüstung über deren letzte Stufe hinaus auf: Ein Versuch fügt in {{success}} % der Fälle eine Stufe hinzu und zerstört den Gegenstand in {{shatter}} %. Sie steht in einem Gebirge, und jede Zerstörung lässt sich auf ein Ersatzexemplar abwälzen.

## Wo ist die Schmiede des Potenzials?

In einem Gebirge, eine Schmiede pro Welt, aber nicht an einer festen Stelle: Die Welt enthält mehrere Orte, an denen sie stehen kann, und der erste davon, dem du nahe kommst, wird zur Schmiede, während die anderen für immer verschwinden. Der nächste dieser Orte steht in der Regel {{homeForgeM}} m von deinem Zuhause entfernt, {{homeForgeMLow}}–{{homeForgeMHigh}} m bei der mittleren Hälfte der Seeds, also ist es eine Reise, die du planst, keine, an der du unterwegs vorbeikommst. Die [Seed-Karte](/tools/map) markiert jeden Ort, an dem sie stehen kann; halte auf den nächsten zu, und dort wirst du sie finden.

## Was kann ich dort aufwerten?

Jede Waffe, jedes Rüstungsteil, jeden Schild, jeden Umhang und jedes Werkzeug, das mehr als eine Stufe hat: Die Schmiede nimmt jeden Gegenstand, dessen Rezept einen Götzen verlangt, und das tun alle bis auf einen. Der [Helm des Beschützers](/bugs#the-helmet-of-the-protector-never-reaches-the-forge-of-potential) verlangt keinen, also kommt er nie zur Schmiede. Was nur eine Stufe hat, bleibt, wie es ist: Schmuckstücke, Bomben, das Irrlicht, Humpen, der Enterhaken.

Hebe einen Gegenstand zuerst an seiner eigenen Werkbank oder Schmiede auf seine letzte Stufe, mit den üblichen Materialien. Die Schmiede des Potenzials nimmt einen Gegenstand auf jeder Stufe, aber jeder Versuch dort ist ein Wurf, selbst einer, den die Werkbank sicher geschafft hätte.

## Was kostet ein Versuch?

Einen Götzen der Stufe des Gegenstands und sonst nichts: einen Kampf-Götzen für eine Waffe oder ein Werkzeug, einen Schutz-Götzen für Rüstung, einen Schild oder einen Umhang. Die Stufe folgt dem Biom, zu dem der Gegenstand gehört, von den Holz-Götzen des Graslands bis zu den Blutgold-Götzen des Hohen Nordens. Götzen liegen in Truhen an den Orten ihres Bioms: in den verlassenen Häusern des Graslands, den Ruinen des Düsterwalds und den Sumpfhütten des Sumpflands, den Höhlen und Hütten des Gebirges, den Hütten der Ebenen, den Türmen der Nebellande, den Festungen und Ruinen der Aschenlande und den Schiffswracks des Hohen Nordens und den Hallen der Mörkhalla; [Höhlen und Dungeons](/catalog/dungeons) listet auf, was jeder Ort enthält.

## Wie stehen die Chancen?

Ein Versuch hebt den Gegenstand in {{success}} % der Fälle eine Stufe an und zerstört ihn in {{shatter}} %; dazwischen gibt es nichts.

## Was bekomme ich zurück, wenn er zerbricht?

Mehr, als du vielleicht fürchtest. Von jedem Material zählt das Spiel zusammen, was jede Stufe des Gegenstands verlangt, von der ersten bis zur aktuellen, und gibt {{returned}} % dieser Summe zurück, auf das Nächste gerundet. Der Gegenstand und sein Götze sind verloren.

Was eine Stufe „verlangt“, verdoppelt sich nicht jedes Mal. Ein Rezept nennt für jedes Material eine Menge für die Herstellung und eine Menge pro Stufe; eine Aufwertung kostet die Menge pro Stufe mal einen Schritt, und der Schritt ist bis Stufe 3 die Stufe minus eins, dann 4 auf Stufe 4 und einen halben Schritt mehr für jede Stufe danach. Also verdoppeln sich die Kosten von Stufe 3 auf Stufe 4 und wachsen dann nur noch um einen halben Schritt pro Stufe. Die Tabelle des Eisenschwerts zeigt jede Stufe, ihren Schritt und ihre Kosten, dann, was zurückkommt.

Figure: breakReturn

Also gibt ein Bruch umso mehr zurück, je höher der Gegenstand steht: Selbst die Stufen der Schmiede, die nur Götzen gekostet haben, zählen mit. Für immer verloren sind der Gegenstand und jeder Götze, den er auf dem Weg nach oben gekostet hat. Dafür sind die Ersatzexemplare weiter unten da.

## Ist es Glück?

Nein. Das Spiel lost das Ergebnis deines ersten Versuchs mit einem Gegenstand auf einer Stufe aus drei Dingen aus: der Sekunde, in der deine Figur erstellt wurde, dem Gegenstand und der Stufe, die du anstrebst. Die Sekunde ist die, die die Uhr deines Computers zeigte, als du die Figur erstellt hast, gespeichert in ihrem Spielstand. Nichts anderes fließt ein: nicht der Name, nicht deine Fertigkeit, nicht die Welt, nicht die Stunde des Versuchs. Nach jedem Versuch rückt das Spiel diesen Gegenstand und diese Stufe zu ihrer nächsten Auslosung weiter und speichert das mit der Figur, also ändert ein Neuladen der Welt nichts, und eine andere Figur, in einer anderen Sekunde erstellt, bekommt für denselben Gegenstand andere Antworten.

Also ist der erste Versuch bekannt, bevor du den Knopf drückst, wenn du weißt, wann die Figur erstellt wurde. Das Spiel sagt es dir: Starte es mit der Startoption `-console`, drück F5 in deiner Welt und tippe `stats`; die Zeile Created ist die Uhrzeit. Der Rechner unten nimmt diese Uhrzeit und einen Gegenstand und zeigt die Leiter, die diese Figur bis Stufe {{top}} hinaufsteigt: jeden Versuch jedes Schritts, der Reihe nach.

## Wie viele Exemplare und Götzen braucht meine Figur?

Wähle den Götzen und den Gegenstand und gib Datum und Uhrzeit aus der Zeile Created sekundengenau an. Die Tabelle ist die Leiter dieser Figur, eine Zeile pro Schritt: Ein Haken ist ein Versuch, der ein Exemplar um eine Stufe anhebt, ein Kreuz einer, der es zerstört, und über der Tabelle steht, wie viele Exemplare du machen und wie viele Götzen du mitnehmen musst. Diese Uhrzeit stammt von der Uhr deines Computers, also gilt die Leiter auf dem Computer, auf dem du die Figur spielst. Du kannst die Uhrzeit nicht ablesen? Lass das Feld leer: Der Weg ist derselbe, unbekannt ist nur, wie viele Exemplare und Götzen du brauchst.

Figure: ladder

## Wie hebe ich einen Gegenstand an, ohne ihn zu zerstören?

Mit Ersatzexemplaren, eine Leiter hinauf. Ein Versuch gehört zu der Stufe, auf die er zielt, nicht zu dem Exemplar, das ihn macht: Welches Exemplar des Gegenstands auch 4 → 5 versucht, es nimmt den nächsten Versuch dieses Schritts. So geht ein zerstörender Versuch auf ein Ersatzexemplar, und der gute bleibt für das Exemplar, das weitergeht. Das Ersatzexemplar muss dort stehen, wo der Schritt beginnt: Ein Exemplar auf Stufe 1 verbraucht nur die Versuche von 1 → 2, und einen zerstörenden Versuch bei 6 → 7 verbraucht nur ein Exemplar auf Stufe 6. Darum steigen alle Exemplare gemeinsam auf.

1. Erstelle eine neue Figur für die Schmiede. Liest du ihre Erstellungszeit mit `stats` ab, nennt der Rechner oben, wie viele Exemplare du machen und wie viele Götzen du mitnehmen musst, und zeichnet die Leiter; jede Figur hat ihre eigene, also erstelle ein paar, schau jede nach und steig mit der billigsten auf. Ohne die Uhrzeit ist der Weg derselbe, du kennst nur die Zahl nicht im Voraus: Nimm mehr Exemplare mit, als du denkst. Ein Gegenstand braucht von seiner letzten Werkbankstufe bis {{top}} im Schnitt {{forgeIdolsMean}} Götzen, mindestens {{forgeIdolsLeast}} und höchstens {{forgeIdolsMost}}, je nach Figur.
2. Mach mit deiner Hauptfigur die Exemplare und hebe jedes auf dem üblichen Weg auf seine letzte Stufe.
3. Füll eine Truhe in deiner Basis: die Exemplare, die Götzen, einen Satz der Zutaten des Rezepts und Kleidung, die warm genug fürs Gebirge ist.
4. Leere mit der neuen Figur die Truhe und geh an der Station vorbei, die den Gegenstand herstellt, an der mit der Stufe, die sein Rezept verlangt.
5. An der Schmiede versucht jedes Exemplar den ersten Schritt einmal: Manche zerbrechen, der Rest steigt auf. Jedes aufgestiegene Exemplar versucht den nächsten Schritt einmal, und so weiter. Der letzte Schritt lässt einen Gegenstand auf Stufe {{top}}.

Die Versuche eines Schritts kommen in der Reihenfolge, die die Leiter zeigt, welches Exemplar sie auch macht, und die Versuche einer Stufe berühren nie die einer anderen, also stimmt die Zahl, solange diese eine Figur jeden Versuch macht. Eine gelöschte und neu erstellte Figur ist eine neue Figur, in einer neuen Sekunde erstellt, mit einer neuen Leiter.

## Warum braucht die neue Figur die Zutaten?

Die Schmiede listet nur die Rezepte, die eine Figur kennt, und eine neue Figur kennt keins. Das Spiel bringt ihr ein Rezept von selbst bei, sobald zwei Dinge wahr sind: Jede seiner Zutaten, der Götze eingeschlossen, war in den Händen der Figur, und die Figur hat bei der Station gestanden, die es herstellt, auf der Stufe, die das Rezept braucht. Die Zutaten aus der Truhe zu nehmen und an deiner eigenen Schmiede oder Werkbank vorbeizugehen, erledigt beides; nichts muss hergestellt werden, und an der Schmiede des Potenzials zählt keine Fertigkeit.

## Wie gebe ich einen Gegenstand an eine andere Figur weiter?

Über die Welt, nicht über die Figur: Was eine Figur trägt, geht mit, wohin diese Figur geht, also muss der Gegenstand in der Welt zurückgelassen werden, damit die nächste ihn aufheben kann. Leg den Gegenstand und was dazugehört in eine Truhe, geh ins Hauptmenü, wähle die andere Figur, betritt dieselbe Welt und nimm alles heraus. Ein Gegenstand behält in der Truhe seine Stufe, und jede deiner Figuren kann jede deiner Welten betreten.

## Welchen Gegenstand sollte ich mitbringen?

Die Ausrüstung deines letzten Bioms ist die, die es wert ist, angehoben zu werden: Alles Ältere legst du weg, bevor sich seine zusätzlichen Stufen auszahlen. Ein Versuch kostet nichts außer dem Götzen, also wird die Reise um die Götzen und die Ersatzexemplare herum geplant, einen Götzen für jeden Versuch.

Was eine Stufe jedem Gegenstand hinzufügt, steht in seiner Zeile unter „Jede Aufwertung“, auf [Waffen](/catalog/weapons), [Stäbe](/catalog/staffs) und [Rüstung](/catalog/armour).

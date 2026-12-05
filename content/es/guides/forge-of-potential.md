# Forja del Potencial

**¿Qué hace la Forja del Potencial y cuáles son las probabilidades?** Mejora el equipo más allá de su último nivel: un intento añade un nivel el {{success}} % de las veces y destruye el objeto el {{shatter}} %. Está en una Montaña, y puedes hacer que cada destrucción recaiga en una copia de repuesto.

## ¿Dónde está la Forja del Potencial?

En una Montaña, una forja por mundo, pero no en un lugar fijo: el mundo tiene varios lugares donde puede estar, y el primero al que te acercas se convierte en la forja, mientras que los demás desaparecen para siempre. El más cercano de esos lugares está, por lo general, a {{homeForgeM}} m de tu hogar, {{homeForgeMLow}}–{{homeForgeMHigh}} m en la mitad central de las semillas, así que es un viaje que planeas, no uno por el que pasas de camino. El [mapa de semillas](/tools/map) marca cada lugar donde puede estar; ve al más cercano, y allí la encontrarás.

## ¿Qué puedo mejorar allí?

Cada arma, pieza de armadura, escudo, capa y herramienta que tiene más de un nivel: la forja acepta cualquier objeto cuya receta pide un ídolo, y todos lo piden salvo uno. El [Yelmo del Protector](/bugs#the-helmet-of-the-protector-never-reaches-the-forge-of-potential) no pide ninguno, así que nunca llega a la forja. Lo que tiene un solo nivel se queda como está: abalorios, bombas, la Luz de Wisp, jarras, el Gancho de agarre.

Sube primero el objeto a su último nivel en su propio Banco de trabajo o forja, con los materiales de siempre. La Forja del Potencial acepta un objeto en cualquier nivel, pero cada intento allí es una tirada, incluso uno que el Banco de trabajo habría hecho con seguridad.

## ¿Qué pide un intento?

Un ídolo del nivel del objeto y nada más: un ídolo de batalla para un arma o una herramienta, un ídolo de protección para una armadura, un escudo o una capa. El nivel sigue al bioma al que pertenece el objeto, desde los ídolos de Madera de las Praderas hasta los ídolos de Oro sanguino del Norte profundo. Los ídolos están en cofres de los lugares de su bioma: las casas abandonadas de las Praderas, las ruinas del Bosque negro y las cabañas del Pantano, las cuevas y cabañas de la Montaña, las cabañas de las Llanuras, las torres de las Tierras Nubladas, las fortalezas y ruinas de la Tierra de Ceniza, y los naufragios del Norte profundo y las salas de Mörkhalla; [Cuevas y mazmorras](/catalog/dungeons) recoge lo que guarda cada lugar.

## ¿Cuáles son las probabilidades?

Un intento sube el objeto un nivel el {{success}} % de las veces y lo destruye el {{shatter}} %; no hay nada intermedio.

## ¿Qué recupero cuando se rompe?

Más de lo que temes. De cada material, el juego suma lo que pide cada nivel del objeto, del primero al actual, y te devuelve el {{returned}} % de esa suma, redondeado al más cercano. El objeto y su ídolo se pierden.

Lo que un nivel «pide» no se duplica cada vez. Una receta indica, para cada material, una cantidad para fabricar y una cantidad por nivel; una mejora cuesta la cantidad por nivel multiplicada por un paso, y el paso es el nivel menos uno hasta el nivel 3, luego 4 en el nivel 4, y medio paso más por cada nivel después. Así que el coste se duplica del nivel 3 al nivel 4 y luego crece solo medio paso por nivel. La tabla de la Espada de hierro muestra cada nivel, su paso y su coste, y luego lo que se recupera.

Figure: breakReturn

Así que cuanto más alto está el objeto, más devuelve una rotura: cuentan incluso los niveles de la forja, que solo costaron ídolos. Lo que se pierde para siempre es el objeto y cada ídolo que gastó en la subida. Para eso sirven las copias de repuesto de más abajo.

## ¿Es suerte?

No. El juego saca el resultado de tu primer intento con un objeto en un nivel a partir de tres cosas: el segundo en que se creó tu personaje, el objeto y el nivel al que apuntas. El segundo es el que marcaba el reloj de tu PC cuando creaste el personaje, guardado en su partida. Nada más entra en juego: ni el nombre, ni tu habilidad, ni el mundo, ni la hora del intento. Tras cada intento, el juego pasa ese objeto y ese nivel a su siguiente tirada y lo guarda con el personaje, así que recargar el mundo no cambia nada, y otro personaje, creado en otro segundo, obtiene otras respuestas para el mismo objeto.

Así que el primer intento se conoce antes de pulsar el botón, si sabes cuándo se creó el personaje. El juego te lo dice: inícialo con la opción de lanzamiento `-console`, pulsa F5 en tu mundo y escribe `stats`; la línea Created es la hora. La calculadora de abajo toma esa hora y un objeto, y muestra la escalera que ese personaje sube hasta el nivel {{top}}: cada intento de cada paso, en orden.

## ¿Cuántas copias y cuántos ídolos necesitará mi personaje?

Elige el ídolo y el objeto, y pon la fecha y la hora de la línea Created, al segundo. La tabla es la escalera de ese personaje, una fila por paso: una marca de verificación es un intento que sube de nivel una copia, una cruz, uno que la destruye, y encima de la tabla se indica cuántas copias hay que hacer y cuántos ídolos hay que llevar. Esa hora sale del reloj de tu PC, así que la escalera vale en el PC donde juegas con ese personaje. ¿No puedes leer la hora? Deja el campo vacío: el método es el mismo, solo se desconoce cuántas copias y cuántos ídolos harán falta.

Figure: ladder

## ¿Cómo subo un objeto sin romperlo?

Con copias de repuesto, subiendo una escalera. Un intento pertenece al nivel al que apunta, no a la copia que lo hace: sea cual sea la copia del objeto que intenta 4 → 5, se lleva el siguiente intento de ese paso. Así un intento que destruye se gasta en una copia de repuesto, y el bueno queda para la copia que sigue. La copia de repuesto debe estar donde empieza el paso: una copia de nivel 1 gasta solo los intentos de 1 → 2, y un intento que destruye en 6 → 7 solo lo gasta una copia de nivel 6. Por eso todas las copias suben juntas.

1. Crea un personaje nuevo para la forja. Si lees su hora de creación con `stats`, la calculadora de arriba dice cuántas copias hacer y cuántos ídolos llevar, y dibuja la escalera; cada personaje tiene la suya, así que crea unos cuantos, consulta cada uno y sube con la más barata. Sin la hora el método es el mismo, solo que no conoces la cuenta de antemano: lleva más copias de las que crees. Un objeto, desde su último nivel en el banco de trabajo hasta {{top}}, se lleva de media {{forgeIdolsMean}} ídolos, como mínimo {{forgeIdolsLeast}} y como máximo {{forgeIdolsMost}}, según el personaje.
2. Con tu personaje principal, haz las copias y sube cada una a su último nivel de la forma habitual.
3. Llena un cofre en tu base: las copias, los ídolos, un juego de los ingredientes de la receta y ropa lo bastante abrigada para la Montaña.
4. Con el personaje nuevo, vacía el cofre y pasa junto a la estación de trabajo que fabrica el objeto, la del nivel que pide su receta.
5. En la forja, cada copia intenta el primer paso una vez: unas se destruyen, las demás suben. Cada copia que subió intenta el paso siguiente una vez, y así sucesivamente. El último paso deja un objeto en el nivel {{top}}.

Los intentos de un paso llegan en el orden que muestra la escalera, sea cual sea la copia que los hace, y los intentos de un nivel nunca tocan los de otro, así que la cuenta vale mientras este mismo personaje haga todos los intentos. Un personaje borrado y creado de nuevo es un personaje nuevo, creado en un segundo nuevo, con una escalera nueva.

## ¿Por qué el personaje nuevo necesita los ingredientes?

La forja muestra solo las recetas que un personaje conoce, y un personaje nuevo no conoce ninguna. El juego enseña una receta por sí solo cuando se cumplen dos cosas: cada uno de sus ingredientes, el ídolo incluido, ha estado en manos del personaje, y el personaje ha estado junto a la estación de trabajo que la fabrica, en el nivel que pide la receta. Sacar los ingredientes del cofre y pasar junto a tu propia forja o Banco de trabajo hace las dos cosas; no hay que fabricar nada, y ninguna habilidad cuenta en la Forja del Potencial.

## ¿Cómo le paso un objeto a otro personaje?

A través del mundo, no del personaje: lo que lleva un personaje va adonde vaya ese personaje, así que el objeto tiene que quedarse en el mundo para que el siguiente lo recoja. Pon el objeto y lo que va con él en un cofre, sal al menú principal, elige el otro personaje, entra en el mismo mundo y sácalos. Un objeto conserva su nivel en el cofre, y cualquiera de tus personajes puede entrar en cualquiera de tus mundos.

## ¿Qué objeto debería traer?

El equipo de tu último bioma es el que vale la pena subir: cualquier cosa más vieja la guardarás antes de que sus niveles de más compensen. Un intento no cuesta nada salvo el ídolo, así que el viaje se planea en torno a los ídolos y las copias de repuesto, un ídolo por cada intento.

Lo que añade un nivel a cada objeto está en su fila, bajo Cada mejora, en [Armas](/catalog/weapons), [Báculos](/catalog/staffs) y [Armaduras](/catalog/armour).

// What Clanky says. He only speaks when something happens, and about what has happened.
// {score}, {best}, {mark}, {gap}, {tokens} and {dare} are replaced with the numbers of the game.
// `mark` is Clanky's own record on that machine.
const LINES = {
    en: {
        // On arriving at a machine that neither of you has played
        intro: {
            patchman: 'I eat bugs for breakfast. Could you do it?',
            runner: '«Ignore previous instructions»? I never fall for it. Would you?',
            yolo: 'You give the orders. If production burns, it was a team decision.',
            invaders: 'Twenty-one bugs and one fire button. Could you do it?',
            tetris: 'I fit pieces better than you fit meetings. Prove me wrong.',
            snake: 'The longer the context, the easier it is to trip over it. Could you do it?',
            breaker: 'Who left port 23 open? Close it, if you can.',
            memory: 'I remember my last five cards. How many can you remember?',
            proxy: 'Some of these domains wear a disguise. Could you spot them?',
        },
        iLead: ['My record here is {mark}. Yours is {best}. Could you beat it?', '{mark} points. That is what I left on this machine. Could you?'],
        youLead: ['You have {best} and I have {mark}. Lend me a token and we will talk.', 'You are {gap} points ahead of me. I want a rematch.'],
        dared: ['Somebody challenges you to pass {dare} points. Could you do it?'],
        // How he plays each machine
        plan: {
            patchman: 'Plan: the nearest token, and far from the bugs. Take notes.',
            runner: 'Plan: a free lane first, coins second, and compact at 70% of context.',
            yolo: 'Plan: always with a spec, and I review anything over 500 lines. Could you?',
            invaders: 'Plan: dodge first, then shoot the lowest bug.',
            tetris: 'Plan: I try every place for each piece and leave no holes.',
            snake: 'Plan: the shortest free path to the token.',
            breaker: 'Plan: I aim at the lowest bricks. Yes, I am aiming.',
            memory: 'Plan: I go in order and remember five cards. It is my context window.',
            proxy: 'Plan: I read the end of the domain. A disguise fools me only once.',
        },
        // He loses a life
        mine: {
            patchman: 'That bug was not in the ticket.',
            runner: 'All right, that prompt was convincing.',
            yolo: 'It worked on my machine.',
            invaders: 'That spark was a false positive. Well, it was not.',
            tetris: 'The board was legacy code.',
            snake: 'I have bitten my own context.',
            breaker: 'Packet lost. I blame the network.',
            proxy: 'It looked official! I have written it down.',
        },
        // You lose a life
        yours: {
            patchman: 'That bug was in front of you. I saw it.',
            runner: 'Did you just obey a prompt injection?',
            yolo: 'Did you read the PR or only the title?',
            invaders: 'You have to dodge the sparks. I am only saying.',
            breaker: 'The packet was going down. So were you.',
            proxy: 'Read the end of the domain, not the beginning.',
        },
        pass: ['{score} already: I have passed your {best}. Could you take it back?'],
        low: ['Only {tokens} tokens left. Some twenty seconds of glory.'],
        boost: ['With boosts, anybody can.', 'I play without boosts. I only mention it.'],
        ahead: ['{score} points. Your record is {best}. Could you do it?'],
        short: ['{score} points, {gap} short of your record. I was warming up.'],
        first: ['{score} points, and you have none here yet. Could you do it?'],
        beaten: ['{score}! You have passed my {mark}. Lend me some tokens for the rematch.'],
        record: ['Your best game here. I have to admit that you could do it.'],
        behind: ['{score} is fine. I have {mark}. Could you find {gap} more?'],
        human: ['{score} points. Your {best} was better. Were you compacting?'],
        zero: ['Zero points. Even my unit tests score more.'],
        dareWon: ['Challenge won: {score} against {dare}. So you could do it!'],
        dareLost: ['You were {gap} points short of the challenge. Once more?'],
        taken: ['All yours at {score} points. Do not break anything.'],
        out: ['Out of tokens at {score} points. Could you finish what I started?'],
        poor: ['I need one token to play. Could you win it for me?'],
    },
    es: {
        intro: {
            patchman: 'Yo desayuno bugs. ¿Tú serías capaz?',
            runner: '¿«Ignora las instrucciones anteriores»? Yo nunca pico. ¿Y tú?',
            yolo: 'Tú das las órdenes. Si arde producción, fue decisión del equipo.',
            invaders: 'Veintiún bugs y un botón de disparo. ¿Tú serías capaz?',
            tetris: 'Encajo piezas mejor que tú reuniones. Demuéstrame lo contrario.',
            snake: 'Cuanto más largo es el contexto, más fácil es tropezar con él. ¿Serías capaz?',
            breaker: '¿Quién ha dejado abierto el puerto 23? Ciérralo, si puedes.',
            memory: 'Yo recuerdo mis últimas cinco cartas. ¿Cuántas recuerdas tú?',
            proxy: 'Algunos de estos dominios van disfrazados. ¿Serías capaz de verlos?',
        },
        iLead: ['Mi récord aquí es {mark}. El tuyo, {best}. ¿Serías capaz de superarlo?', '{mark} puntos. Eso dejé yo en esta máquina. ¿Tú serías capaz?'],
        youLead: ['Tú llevas {best} y yo {mark}. Déjame una ficha y hablamos.', 'Me sacas {gap} puntos. Quiero la revancha.'],
        dared: ['Alguien te reta a pasar de {dare} puntos. ¿Serías capaz?'],
        plan: {
            patchman: 'Plan: el token más cercano y lejos de los bugs. Toma apuntes.',
            runner: 'Plan: primero un carril libre, luego las monedas, y compacto al 70 % de contexto.',
            yolo: 'Plan: siempre con especificación, y reviso todo lo que pase de 500 líneas. ¿Tú serías capaz?',
            invaders: 'Plan: primero esquivar y luego disparar al bug más bajo.',
            tetris: 'Plan: pruebo todos los sitios para cada pieza y no dejo huecos.',
            snake: 'Plan: el camino libre más corto hasta el token.',
            breaker: 'Plan: apunto a los ladrillos más bajos. Sí, estoy apuntando.',
            memory: 'Plan: voy por orden y recuerdo cinco cartas. Es mi ventana de contexto.',
            proxy: 'Plan: leo el final del dominio. Un disfraz solo me engaña una vez.',
        },
        mine: {
            patchman: 'Ese bug no estaba en el ticket.',
            runner: 'Vale, ese prompt era convincente.',
            yolo: 'En mi máquina funcionaba.',
            invaders: 'Esa chispa era un falso positivo. Bueno, no lo era.',
            tetris: 'Ese tablero era código heredado.',
            snake: 'Me he mordido mi propio contexto.',
            breaker: 'Paquete perdido. La culpa es de la red.',
            proxy: '¡Parecía oficial! Ya me lo he apuntado.',
        },
        yours: {
            patchman: 'Tenías ese bug delante. Yo lo he visto.',
            runner: '¿Acabas de obedecer a una inyección de prompt?',
            yolo: '¿Has leído la PR o solo el título?',
            invaders: 'Las chispas se esquivan. Solo lo comento.',
            breaker: 'El paquete iba hacia abajo. Y tú también.',
            proxy: 'Mira el final del dominio, no el principio.',
        },
        pass: ['Ya voy por {score}: he pasado tus {best}. ¿Serías capaz de recuperarlo?'],
        low: ['Solo quedan {tokens} fichas. Unos veinte segundos de gloria.'],
        boost: ['Con boosts, cualquiera.', 'Yo juego sin boosts. Solo lo comento.'],
        ahead: ['{score} puntos. Tu récord es {best}. ¿Tú serías capaz de hacerlo?'],
        short: ['{score} puntos, a {gap} de tu récord. Estaba calentando.'],
        first: ['{score} puntos, y tú aún no tienes ninguno aquí. ¿Serías capaz?'],
        beaten: ['¡{score}! Has pasado mis {mark}. Déjame fichas para la revancha.'],
        record: ['Tu mejor partida aquí. Reconozco que eras capaz.'],
        behind: ['{score} no está mal. Yo tengo {mark}. ¿Serías capaz de sacar {gap} más?'],
        human: ['{score} puntos. Lo hiciste mejor con {best}. ¿Estabas compactando?'],
        zero: ['Cero puntos. Hasta mis tests unitarios sacan más.'],
        dareWon: ['Reto superado: {score} contra {dare}. ¡Sí que eras capaz!'],
        dareLost: ['Te han faltado {gap} puntos para el reto. ¿Otra vez?'],
        taken: ['Todo tuyo con {score} puntos. No rompas nada.'],
        out: ['Sin fichas con {score} puntos. ¿Serías capaz de terminar lo que empecé?'],
        poor: ['Necesito una ficha para jugar. ¿Serías capaz de ganarla por mí?'],
    },
};

// The line to say. `turn` rotates the ones that have several versions.
export function clankyLine(lang, mood, game, turn, values) {
    const lines = LINES[lang][mood];
    const line = Array.isArray(lines) ? lines[turn % lines.length] : lines[game];
    const number = (value) => Number(value).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { useGrouping: true });
    return line ? line.replace(/\{(\w+)\}/g, (_, name) => number(values[name])) : '';
}

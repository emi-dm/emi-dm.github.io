// What Clanky says. He only speaks when something happens, and about what has happened.
// {score}, {best}, {mark}, {gap}, {tokens} and {dare} are replaced with the numbers of the game.
// `mark` is Clanky's own record on that machine.
const LINES = {
    en: {
        intro: {
            pacman: 'Four ghosts and a maze full of pellets. Could you clear it?',
            tetris: 'I fit pieces better than you fit meetings. Prove me wrong.',
            pinball: 'Chrome ball, neon bumpers, zero gravity mercy. Could you keep it alive?',
        },
        iLead: ['My record here is {mark}. Yours is {best}. Could you beat it?', '{mark} points. That is what I left on this machine. Could you?'],
        youLead: ['You have {best} and I have {mark}. Lend me a token and we will talk.', 'You are {gap} points ahead of me. I want a rematch.'],
        dared: ['Somebody challenges you to pass {dare} points. Could you do it?'],
        plan: {
            pacman: 'Plan: nearest pellet, stay clear of ghosts, hunt when powered up.',
            tetris: 'Plan: I test every drop position and leave zero holes.',
            pinball: 'Plan: full plunger launch, snappy flippers, chase the A-B-C multiplier.',
        },
        mine: {
            pacman: 'That ghost took a shortcut!',
            tetris: 'That board was already tilted.',
            pinball: 'Right down the center drain. Unfair!',
        },
        yours: {
            pacman: 'That ghost was right in front of you. I saw it.',
            pinball: 'Try nudging the table next time before it drains!',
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
        human: ['{score} points. Your {best} was better. Warming up?'],
        zero: ['Zero points. Even my idle loop scores more.'],
        dareWon: ['Challenge won: {score} against {dare}. So you could do it!'],
        dareLost: ['You were {gap} points short of the challenge. Once more?'],
        taken: ['All yours at {score} points. Do not drop the combo.'],
        out: ['Out of tokens at {score} points. Could you finish what I started?'],
        poor: ['I need one token to play. Could you win it for me?'],
    },
    es: {
        intro: {
            pacman: 'Cuatro fantasmas y un laberinto lleno de bolas. ¿Tú serías capaz?',
            tetris: 'Encajo piezas mejor que tú reuniones. Demuéstrame lo contrario.',
            pinball: 'Bola cromada, bumpers de neón y cero piedad. ¿Serías capaz de aguantarla?',
        },
        iLead: ['Mi récord aquí es {mark}. El tuyo, {best}. ¿Serías capaz de superarlo?', '{mark} puntos. Eso dejé yo en esta máquina. ¿Tú serías capaz?'],
        youLead: ['Tú llevas {best} y yo {mark}. Déjame una ficha y hablamos.', 'Me sacas {gap} puntos. Quiero la revancha.'],
        dared: ['Alguien te reta a pasar de {dare} puntos. ¿Serías capaz?'],
        plan: {
            pacman: 'Plan: el punto más cercano, lejos de los fantasmas y a cazarlos con energía.',
            tetris: 'Plan: pruebo todos los sitios para cada pieza y no dejo huecos.',
            pinball: 'Plan: lanzamiento a tope, flippers rápidos y a por el multiplicador A-B-C.',
        },
        mine: {
            pacman: '¡Ese fantasma ha tomado un atajo!',
            tetris: 'Ese tablero venía con trampa.',
            pinball: 'Justo por el hueco del centro. ¡Injusto!',
        },
        yours: {
            pacman: 'Tenías ese fantasma delante. Yo lo he visto.',
            pinball: '¡Prueba a darle un empujón a la mesa antes de que se cuele!',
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
        human: ['{score} puntos. Lo hiciste mejor con {best}. ¿Calentando?'],
        zero: ['Cero puntos. Hasta mi bucle en reposo saca más.'],
        dareWon: ['Reto superado: {score} contra {dare}. ¡Sí que eras capaz!'],
        dareLost: ['Te han faltado {gap} puntos para el reto. ¿Otra vez?'],
        taken: ['Todo tuyo con {score} puntos. No pierdas el combo.'],
        out: ['Sin fichas con {score} puntos. ¿Serías capaz de terminar lo que empecé?'],
        poor: ['Necesito una ficha para jugar. ¿Serías capaz de ganarla por mí?'],
    },
};

export function clankyLine(lang, mood, game, turn, values) {
    const lines = LINES[lang][mood];
    const line = Array.isArray(lines) ? lines[turn % lines.length] : lines[game];
    const number = (value) => Number(value).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { useGrouping: true });
    return line ? line.replace(/\{(\w+)\}/g, (_, name) => number(values[name])) : '';
}

/**
 * Contenuti del sito. Testi scritti come base: da verificare con l'azienda
 * (servizi effettivamente offerti, macchinari, dati di contatto).
 */

export type Motif = 'stack' | 'thread' | 'spine' | 'foil' | 'press' | 'fold' | 'spiral' | 'box' | 'hands';

export interface Lavorazione {
	slug: string;
	title: string;
	kicker: string;
	short: string;
	long: string;
	specs: string[];
	motif: Motif;
}

export const lavorazioni: Lavorazione[] = [
	{
		slug: 'brossura-fresata',
		title: 'Brossura fresata',
		kicker: 'PUR · EVA',
		short: 'La legatura più versatile per cataloghi, manuali e narrativa.',
		long: 'Il dorso delle segnature viene fresato e incollato direttamente alla copertina. Con colla PUR otteniamo aperture più ampie e una tenuta superiore anche su carte patinate e pesanti.',
		specs: ['Colla PUR o EVA', 'Alette e copertine con bandelle', 'Dalle tirature brevi alle grandi'],
		motif: 'stack',
	},
	{
		slug: 'filo-refe',
		title: 'Cucitura filo refe',
		kicker: 'Brossura cucita',
		short: 'Ogni segnatura cucita a filo: il libro si apre e dura nel tempo.',
		long: 'Le segnature vengono cucite una ad una prima dell’incollaggio. È la scelta per libri d’arte, volumi fotografici ed edizioni pensate per essere sfogliate a lungo.',
		specs: ['Apertura piatta', 'Ideale per carte pesanti', 'Abbinabile a cartonato'],
		motif: 'thread',
	},
	{
		slug: 'cartonato',
		title: 'Cartonato',
		kicker: 'Copertina rigida',
		short: 'Copertine rigide in carta, tela o similpelle, dorso tondo o quadro.',
		long: 'Dal capitello al segnalibro in nastro, dal dorso tondo a quello quadro: costruiamo copertine rigide rivestite in carta stampata, tela o materiali speciali, con sguardie neutre o stampate.',
		specs: ['Dorso tondo o quadro', 'Capitello e segnalibro', 'Sovraccoperta'],
		motif: 'spine',
	},
	{
		slug: 'punto-metallico',
		title: 'Punto metallico',
		kicker: 'Spillatura',
		short: 'Rapido ed economico per riviste, brochure e cataloghi sottili.',
		long: 'Le segnature vengono raccolte a cavallo e cucite con punti metallici sul dorso. Disponibile anche con punto ad occhiello per l’archiviazione in raccoglitore.',
		specs: ['Riviste e brochure', 'Punto ad occhiello', 'Formati speciali'],
		motif: 'fold',
	},
	{
		slug: 'spirale-wire-o',
		title: 'Spirale e Wire-O',
		kicker: 'Rilegatura ad anelli',
		short: 'Calendari, agende e manuali che si aprono a 360°.',
		long: 'Anelli metallici o spirali in plastica in diversi colori e passi, con eventuale copertina rigida e calendario da tavolo.',
		specs: ['Apertura a 360°', 'Colori e passi diversi', 'Calendari da tavolo'],
		motif: 'spiral',
	},
	{
		slug: 'piega-raccolta',
		title: 'Piega e raccolta',
		kicker: 'Allestimento',
		short: 'Piega dei fogli stampati, raccolta e collazione delle segnature.',
		long: 'Il primo passaggio di ogni libro: pieghiamo i fogli macchina in segnature, le raccogliamo nell’ordine corretto e le controlliamo prima della legatura.',
		specs: ['Pieghe parallele e a croce', 'Raccolta segnature', 'Controllo collazione'],
		motif: 'press',
	},
	{
		slug: 'nobilitazioni',
		title: 'Nobilitazioni',
		kicker: 'Il dettaglio che si tocca',
		short: 'Plastificazione, stampa a caldo, rilievi e verniciature selettive.',
		long: 'Plastificazione opaca, lucida o soft-touch, lamina a caldo oro e argento, rilievo a secco e vernice UV selettiva: le finiture che rendono una copertina riconoscibile al tatto.',
		specs: ['Soft-touch', 'Lamina a caldo', 'Rilievo e UV selettivo'],
		motif: 'foil',
	},
	{
		slug: 'artigianale',
		title: 'Legatoria artigianale',
		kicker: 'Pezzi unici',
		short: 'Tesi, edizioni numerate, libri d’arte, cofanetti e restauro.',
		long: 'Accanto alla produzione industriale c’è il banco del legatore: piccoli numeri, materiali scelti e lavorazioni a mano per chi cerca un oggetto unico.',
		specs: ['Edizioni numerate', 'Cofanetti su misura', 'Tesi e album'],
		motif: 'hands',
	},
	{
		slug: 'confezionamento',
		title: 'Confezionamento',
		kicker: 'Pronto da spedire',
		short: 'Cellofanatura, fascettatura, imballo e preparazione spedizioni.',
		long: 'Il libro esce da noi pronto per la distribuzione: cellofanato singolarmente o a pacchi, etichettato, pallettizzato e preparato per il corriere.',
		specs: ['Cellofanatura', 'Imballo e pallet', 'Logistica'],
		motif: 'box',
	},
];

import React, { useEffect, useState } from 'react';
import { X, Compass, Landmark, Music, BookOpen, Crown, MapPin, Sparkles, ShieldCheck, Library } from 'lucide-react';
import { TierPinIcon } from './TierPinIcon';

interface AtlasInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  tierCounts: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  onSelectVenue?: (venueId: string) => void;
  defaultTab?: 'history' | 'guide' | 'sources';
}

export const AtlasInfoModal: React.FC<AtlasInfoModalProps> = ({
  isOpen,
  onClose,
  tierCounts,
  onSelectVenue,
  defaultTab = 'history',
}) => {
  const [activeTab, setActiveTab] = useState<'history' | 'guide' | 'sources'>(defaultTab);

  // Sync tab if defaultTab changes when opening
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const LandmarkJumpButton = ({
    venueId,
    label,
    city,
    year,
  }: {
    venueId: string;
    label: string;
    city: string;
    year?: string | number;
  }) => (
    <button
      type="button"
      onClick={() => onSelectVenue?.(venueId)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#19273c] hover:bg-[#273c5c] border border-amber-500/60 hover:border-amber-400 text-amber-200 hover:text-amber-100 transition shadow-sm cursor-pointer text-xs md:text-sm font-cinzel group text-left"
      title={`Fly to ${label} on the Globe`}
    >
      <MapPin className="h-3.5 w-3.5 text-amber-400 group-hover:scale-110 transition-transform shrink-0" />
      <span className="font-bold">{label}</span>
      <span className="text-[11px] text-slate-300 font-garamond italic">
        ({city}{year ? `, ${year}` : ''})
      </span>
    </button>
  );

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md select-none font-serif overflow-y-auto cursor-default"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        className="pointer-events-auto relative w-full max-w-5xl 2xl:max-w-6xl rounded-xl border border-amber-500/60 bg-[#18263a] p-5 md:p-6 shadow-2xl text-slate-100 max-h-[92vh] overflow-y-auto my-auto z-50 flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.95), 0 0 40px rgba(212, 175, 55, 0.2)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-amber-900/60 pb-3.5 mb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/70 bg-gradient-to-br from-[#8d1720] to-[#5a0d15] text-amber-200 shadow-lg shrink-0">
              <Compass className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-cinzel text-xl md:text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300">
                The World of Opera: Atlas & History
              </h2>
              <p className="text-xs md:text-sm text-amber-200 font-garamond font-medium mt-0.5">
                From Late Renaissance Humanism to Global Public Stages
              </p>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer border border-slate-700/80 bg-[#1e2f49] shrink-0 shadow"
            title="Close guide (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-700/80 pb-3 mb-4 shrink-0">
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-lg font-cinzel text-xs md:text-sm font-bold transition cursor-pointer ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-amber-700/40 to-amber-900/40 text-amber-200 border border-amber-500/80 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <BookOpen className="h-4 w-4 text-amber-400" />
            <span>The Genesis & Evolution of Opera</span>
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-lg font-cinzel text-xs md:text-sm font-bold transition cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-gradient-to-r from-amber-700/40 to-amber-900/40 text-amber-200 border border-amber-500/80 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Compass className="h-4 w-4 text-amber-400" />
            <span>Atlas Guide & Venue Tiers</span>
          </button>
          <button
            onClick={() => setActiveTab('sources')}
            className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-lg font-cinzel text-xs md:text-sm font-bold transition cursor-pointer ${
              activeTab === 'sources'
                ? 'bg-gradient-to-r from-amber-700/40 to-amber-900/40 text-amber-200 border border-amber-500/80 shadow-md'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span>Sources & Historical Archives</span>
          </button>
        </div>

        {/* TAB 1: HISTORICAL CHRONICLE */}
        {activeTab === 'history' && (
          <div className="space-y-5 text-left font-garamond text-slate-200 leading-relaxed overflow-y-auto pr-1">
            {/* Section 1: Florence & Renaissance Revival of Antiquity */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">1</span>
                  Renaissance Genesis: Florence and the Revival of Greek Drama
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">Late 16th Century</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  Opera did not begin as commercial popular entertainment; it originated in late 16th-century <strong className="text-amber-200">Florence</strong> as an intellectual and aesthetic experiment among Renaissance humanists seeking to reconstruct the lost dramatic performance practices of ancient Greece. While Claudio Monteverdi's <em>L'Orfeo</em> (premiered in Mantua in 1607) is widely regarded as the earliest opera to hold a lasting place in the international repertoire, the theoretical foundations and musical techniques that made it possible were forged decades earlier in the private intellectual circles of Florence.
                </p>
                <p>
                  <strong className="text-amber-300">The Florentine Camerata (c. 1573–1587):</strong> An informal academy of humanist scholars, poets, and musicians began gathering at the palace of Count Giovanni de' Bardi. Known as the <em className="text-amber-100">Camerata de' Bardi</em>, their goal was not to invent an entirely new genre, but to recover the emotional catharsis of classical Greek tragedy, which ancient treatises documented had been sung or intoned rather than spoken.
                </p>
                <p>
                  <strong className="text-amber-300">Classical Theory & The Invention of Monody:</strong> Because surviving ancient Greek musical notation was fragmentary and indecipherable, the Florentines studied philosophical texts by Plato, Aristotle, and musical theorist Aristoxenus. Convinced that dense Renaissance polyphony—where multiple vocal lines overlapped simultaneously—muddled poetic text and obscured its meaning, lutenist and theorist <strong className="text-amber-200">Vincenzo Galilei</strong> (father of astronomer Galileo Galilei) championed <em className="text-amber-100">monody</em>: a single singing voice declaiming verse with natural speech inflections over simple chordal accompaniment. By mirroring the natural contours of speech, monody established the foundational aesthetic for operatic <em className="text-amber-100">recitative</em>.
                </p>
                <p>
                  <strong className="text-amber-300">The First Staged Operas (Dafne & Euridice):</strong> When Count Bardi relocated to Rome in 1592, leadership transitioned to wealthy nobleman Jacopo Corsi. At <strong className="text-amber-200">Palazzo Corsi-Tornabuoni</strong> during Carnival 1598, Corsi, composer Jacopo Peri, and poet Ottavio Rinuccini staged <em>Dafne</em>—the earliest surviving concept of a sung dramatic play (<em>favola in musica</em>). While <em>Dafne</em>'s score is largely lost, Peri and Rinuccini followed it on 6 October 1600 at the Medici grand ducal <strong className="text-amber-200">Palazzo Pitti</strong> with <em>Euridice</em>, composed for the wedding of Marie de' Medici to King Henry IV of France. <em>Euridice</em> survives as the earliest complete operatic score, demonstrating to visiting European courts the political and artistic utility of continuous musical drama.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Foundational Sites:</span>
                <LandmarkJumpButton venueId="palazzo-bardi-florence" label="Palazzo Bardi" city="Florence" year="1573" />
                <LandmarkJumpButton venueId="palazzo-corsi-florence" label="Palazzo Corsi-Tornabuoni" city="Florence" year="1598" />
                <LandmarkJumpButton venueId="palazzo-pitti-florence" label="Palazzo Pitti" city="Florence" year="1600" />
              </div>
            </div>

            {/* Section 2: Mantua & Princely Rivalry */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">2</span>
                  Mantua, Princely Rivalry, and Monteverdi
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1600s–1610s</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  Following the Medici wedding spectacles in Florence, opera quickly developed from an academic experiment into a central instrument of cultural competition among Italy's fragmented northern courts.
                </p>
                <p>
                  <strong className="text-amber-300">The Court Prestige Race:</strong> In the early 17th century, Italy was not a unified nation, but a patchwork of competing independent duchies, republics, and papal territories (such as Mantua, Florence, Ferrara, Milan, and Modena). Unable to match larger European kingdoms in military size, regional princes competed for continental standing through architecture, humanist scholarship, and court theatrical display.
                </p>
                <p>
                  <strong className="text-amber-300">Mantua and Claudio Monteverdi's L'Orfeo (1607):</strong> Seeking to rival the Medici of Florence and the Este of Ferrara, Duke Vincenzo I Gonzaga of Mantua and his sons commissioned their court maestro, <strong className="text-amber-200">Claudio Monteverdi</strong>, to compose a musical drama for the noble Accademia degli Invaghiti. On 24 February 1607, inside the ducal apartments of <strong className="text-amber-200">Palazzo Ducale di Mantova</strong>, Monteverdi premiered <em>L'Orfeo</em>. Where Florence's earlier works had relied heavily on speech-like recitation, Monteverdi expanded the musical scale: he marshaled a 40-piece instrumental ensemble, integrated madrigalian choruses and recurring instrumental ritornellos, and gave the characters clearer dramatic and psychological definition. <em>L'Orfeo</em> established the genre's viability as a full-scale theatrical form.
                </p>
                <p>
                  <strong className="text-amber-300">Strict Aristocratic Exclusivity:</strong> At this foundational stage, opera remained an aristocratic court monopoly funded entirely by the sovereign's treasury. Staged in private palace chambers exclusively for invited nobility, visiting ambassadors, and resident intellectuals, the general public had no access to these performances.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Foundational Site:</span>
                <LandmarkJumpButton venueId="palazzo-ducale-mantova" label="Palazzo Ducale di Mantova" city="Mantua" year="1607" />
              </div>
            </div>

            {/* Section 3: Venice Commercial Revolution */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">3</span>
                  The Pivot to Venice: Commercial Baroque Opera & The Public Box Office
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1637 Onward</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  While early court opera was a private, deficit-funded spectacle maintained for dynastic prestige, <strong className="text-amber-200">Venice</strong> fundamentally revolutionized the art form by turning it into a public commercial enterprise.
                </p>
                <p>
                  <strong className="text-amber-300">Teatro San Cassiano (1637):</strong> In 1637, the patrician Tron family opened <strong className="text-amber-200">Teatro San Cassiano</strong> as the world's first public opera house where anyone who could purchase an admission ticket could enter.
                </p>
                <p>
                  <strong className="text-amber-300">The Impresario Business Model:</strong> Venice was a wealthy maritime republic governed by merchant patricians with an enormous influx of international tourism during the annual Carnival season. Theatrical impresarios rented theatres from noble families, hired star singers (prime donne and castrati), and financed productions by selling tickets and leasing tiered private boxes (<em className="text-amber-100">palchi</em>). Libretti shifted from solemn court allegories to high-stakes romances, political intrigues, and comic satire. In his seventies, Claudio Monteverdi returned to the stage for Venice's paying public with <em>Il ritorno d'Ulisse in patria</em> (1640) and <em>L'incoronazione di Poppea</em> (1642), establishing the commercial foundation that dominated European opera for centuries.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Foundational Site:</span>
                <LandmarkJumpButton venueId="teatro-san-cassiano-venice" label="Teatro San Cassiano" city="Venice" year="1637" />
              </div>
            </div>

            {/* Section 4: Rome & Papal States */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">4</span>
                  Rome and the Papal States: Papal Patronage and Stage Machinery
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1630s–18th Century</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  In Rome, the Catholic Church and reigning papal families supported opera on a large theatrical scale, alongside Counter-Reformation moral oversight.
                </p>
                <p>
                  <strong className="text-amber-300">Teatro delle Quattro Fontane & Palazzo Barberini:</strong> Cardinal Francesco Barberini constructed a large 3,000-seat theatre inside <strong className="text-amber-200">Palazzo Barberini</strong>. In 1632, Stefano Landi's <em>Il Sant'Alessio</em> (libretto by future Pope Clement IX Giulio Rospigliosi) inaugurated the hall with elaborate stage machinery engineered by <strong className="text-amber-200">Gian Lorenzo Bernini</strong>, featuring flying angels, descending cloud apparitions, and underworld effects.
                </p>
                <p>
                  <strong className="text-amber-300">The Enlightenment & Bel Canto Public Theatres (Argentina & Valle):</strong> As papal prohibitions relaxed in the 18th century, noble families built large public stages. <strong className="text-amber-200">Teatro Valle</strong> (1726) became a leading Roman venue for <em>opera buffa</em>, premiering Rossini's <em>La Cenerentola</em> (1817). Concurrently, <strong className="text-amber-200">Teatro Argentina</strong> (1732) hosted the premiere of Rossini's <em>Il barbiere di Siviglia</em> (1816) and Giuseppe Verdi's Risorgimento-era operas <em>I due Foscari</em> (1844) and <em>La battaglia di Legnano</em> (1849).
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Historic Roman Stages:</span>
                <LandmarkJumpButton venueId="teatro-delle-quattro-fontane-barberini" label="Palazzo Barberini" city="Rome" year="1632" />
                <LandmarkJumpButton venueId="teatro-valle-rome" label="Teatro Valle" city="Rome" year="1726" />
                <LandmarkJumpButton venueId="teatro-argentina-rome" label="Teatro Argentina" city="Rome" year="1732" />
                <LandmarkJumpButton venueId="teatro-apollo-rome" label="Teatro Apollo" city="Rome" year="1795" />
              </div>
            </div>

            {/* Section 5: Pan-European Expansion */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">5</span>
                  The European Expansion: Divergent National Traditions
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">17th–19th Centuries</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  <strong className="text-amber-300">The French Court (Versailles):</strong> Guided by Cardinal Mazarin and King Louis XIV, France absorbed Italian opera but reshaped it into a distinct royal genre: <em className="text-amber-100">Tragédie en musique</em> (spearheaded by Jean-Baptiste Lully and librettist Philippe Quinault). Centered on court ballet, French declamation, and orchestral overtures, French court opera affirmed royal authority under Louis XIV at venues such as the <strong className="text-amber-200">Opéra Royal de Versailles</strong>.
                </p>
                <p>
                  <strong className="text-amber-300">The Neapolitan Vocal Tradition:</strong> Through its four music conservatories, Naples became a major center of vocal and compositional training in 18th-century Europe. The city cultivated both <em>opera seria</em> (librettos by Metastasio) and comic <em>opera buffa</em> (Pergolesi, Cimarosa), centered around Europe's oldest continuously operating public opera house, the <strong className="text-amber-200">Teatro di San Carlo</strong> (1737).
                </p>
                <p>
                  <strong className="text-amber-300">The German Lands & Dynastic Fragmentation (Kleinstaaterei):</strong> Much like Italy, the political fragmentation of the Holy Roman Empire into over 300 principalities, duchies, and electorates fueled musical patronage. Rulers with independent treasuries competed for cultural standing through private court Kapellen and theatres (Bayreuth, Schwetzingen, Ludwigsburg, Gotha). This decentralized tradition later intersected with Richard Wagner's purpose-built festival house, the <strong className="text-amber-200">Bayreuther Festspielhaus</strong> (1876), and found an eccentric late expression under <strong className="text-amber-200">King Ludwig II of Bavaria</strong>, who commissioned private command performances in Munich and built Wagner-themed rooms at <strong className="text-amber-200">Schloss Neuschwanstein</strong> (the Sängersaal) and Linderhof (the Venus Grotto).
                </p>
                <p>
                  <strong className="text-amber-300">London: Puritan Subterfuge & Commercial Patent Houses:</strong> England’s operatic path was shaped by religious upheaval. In 1642, the Puritan Commonwealth outlawed public stage plays. To circumvent the ban, dramatist Sir William Davenant staged <em>The Siege of Rhodes</em> (1656) privately at Rutland House by setting dialogue to continuous recitative and music—presenting it as a sung "moral representation" and producing the first English opera. Following the Restoration, England's constitutional monarchy lacked an absolutist crown purse to fund opera. Instead, opera emerged as a commercial joint-stock enterprise: at <strong className="text-amber-200">The King's Theatre in the Haymarket</strong> (now His Majesty's Theatre, 1705), <strong className="text-amber-200">George Frideric Handel</strong> staged works such as <em>Rinaldo</em> (1711) and <em>Giulio Cesare</em> (1724) for paying aristocratic subscribers and the public box office.
                </p>
                <p>
                  <strong className="text-amber-300">The Habsburg & Princely Courts (Schönbrunn & Eszterháza):</strong> Throughout the 18th century, Central European sovereign courts invested heavily in private opera production. While the imperial family staged works in Vienna at Schlosstheater Schönbrunn and the Burgtheater, Prince Nikolaus "the Magnificent" Esterházy constructed <strong className="text-amber-200">Eszterháza</strong> in western Hungary. Under resident Kapellmeister <strong className="text-amber-200">Joseph Haydn</strong>, the 400-seat private court opera house staged over a thousand performances and premiered Haydn's Italian operatic output (including <em>Lo speziale</em>, <em>Il mondo della luna</em>, and <em>Armida</em>), prompting Empress Maria Theresa's noted remark: <em>"If I want to hear good opera, I go to Eszterháza."</em>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Landmark European Houses:</span>
                <LandmarkJumpButton venueId="opera-royal-versailles" label="Opéra Royal de Versailles" city="Versailles" year="1770" />
                <LandmarkJumpButton venueId="opernhaus-eszterhaza" label="Eszterháza Palace Court Opera" city="Fertőd" year="1768" />
                <LandmarkJumpButton venueId="his-majestys-theatre-london" label="His Majesty's Theatre (King's Theatre)" city="London" year="1705" />
                <LandmarkJumpButton venueId="schloss-neuschwanstein-saengersaal" label="Neuschwanstein (Sängersaal)" city="Füssen" year="1869" />
                <LandmarkJumpButton venueId="teatro-di-san-carlo" label="Teatro di San Carlo" city="Naples" year="1737" />
                <LandmarkJumpButton venueId="hamburgische-staatsoper" label="Hamburgische Staatsoper" city="Hamburg" year="1678" />
                <LandmarkJumpButton venueId="bayreuther-festspielhaus" label="Bayreuther Festspielhaus" city="Bayreuth" year="1876" />
              </div>
            </div>

            {/* Section 6: Late Romanticism, Verismo & Transatlantic Titans */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">6</span>
                  Late Romanticism, Verismo & Transatlantic Civic Houses
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1880s–1940s</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  <strong className="text-amber-300">Puccini & The Verismo Movement:</strong> In the wake of Verdi and Wagner, Italian opera turned toward everyday realism (<em className="text-amber-100">verismo</em>), sparked by Pietro Mascagni's <em>Cavalleria rusticana</em> (1890) and Ruggero Leoncavallo's <em>Pagliacci</em> (1892). Among this generation, <strong className="text-amber-200">Giacomo Puccini</strong> combined lyrical melody and stage craft in four of the most frequently performed works in the operatic repertoire: <em>La bohème</em> (1896), <em>Tosca</em> (1900), <em>Madama Butterfly</em> (1904), and <em>Turandot</em> (1926).
                </p>
                <p>
                  <strong className="text-amber-300">Modernist Ruptures & Expressionism:</strong> Across Central Europe, composers pushed tonality toward its limits. <strong className="text-amber-200">Richard Strauss</strong> provoked sharp critical debate with the psychological intensity of <em>Salome</em> (1905) and <em>Elektra</em> (1909) before turning to a retrospective Viennese idiom in <em>Der Rosenkavalier</em> (1911). <strong className="text-amber-200">Alban Berg</strong> brought atonal expressionism to the stage with <em>Wozzeck</em> (1925), while Moravian composer <strong className="text-amber-200">Leoš Janáček</strong> developed a speech-inflected vocal style in works such as <em>Jenůfa</em> (1904).
                </p>
                <p>
                  <strong className="text-amber-300">The Rise of Transatlantic Civic Houses:</strong> Spurred by industrial growth, large civic opera companies emerged across the Americas. <strong className="text-amber-200">The Metropolitan Opera</strong> in New York (founded in 1883; moving to Lincoln Center in 1966) became one of the largest repertory houses in North America, commissioning Puccini's <em>La fanciulla del West</em> (1910) starring Enrico Caruso. In South America, Buenos Aires opened <strong className="text-amber-200">Teatro Colón</strong> (1908), noted for the acoustics of its horseshoe auditorium and for engaging leading European singers during the Northern Hemisphere's off-season.
                </p>
                <div>
                  <strong className="text-amber-300">Divergent Economic Paradigms:</strong> This era solidified the two structural models funding opera today:
                  <ul className="list-disc list-inside mt-1.5 space-y-1 text-slate-300 pl-1">
                    <li><em className="text-amber-200 font-semibold">The Anglo-American Philanthropic Model:</em> Operating with zero direct federal operational subsidies, American companies (The Met, Chicago Lyric, San Francisco) relied on private donors, corporate boards, ticket subscriptions, and commercial sponsorship—initiating live nationwide radio broadcasts via Texaco in 1931.</li>
                    <li><em className="text-amber-200 font-semibold">The European State-Subsidized Model:</em> German, Austrian, and French houses (the *Staatstheater* / *Stadttheater* network) received 60–80% of operating budgets from municipal and federal tax revenues, enabling permanent resident companies, nightly rotating repertory, and affordable ticket prices for the public.</li>
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Transatlantic Landmark Houses:</span>
                <LandmarkJumpButton venueId="metropolitan-opera" label="Metropolitan Opera House" city="New York" year="1883" />
                <LandmarkJumpButton venueId="teatro-colon" label="Teatro Colón" city="Buenos Aires" year="1908" />
                <LandmarkJumpButton venueId="wiener-staatsoper" label="Wiener Staatsoper" city="Vienna" year="1869" />
                <LandmarkJumpButton venueId="royal-opera-house-covent-garden" label="Royal Opera House (Covent Garden)" city="London" year="1858" />
                <LandmarkJumpButton venueId="teatro-dal-verme-milan" label="Teatro Dal Verme (Pagliacci)" city="Milan" year="1872" />
              </div>
            </div>

            {/* Section 7: Summer Classical Festivals */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">7</span>
                  The Rise of Summer Classical Festivals & Open-Air Residencies
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1910s–Present</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  Throughout the 18th and 19th centuries, opera was an indoor winter ritual for urban society. The 20th century radically expanded this paradigm through the <strong className="text-amber-200">destination summer festival</strong>, uniting operatic drama with open-air ruins, alpine lakes, and pastoral estates.
                </p>
                <p>
                  <strong className="text-amber-300">European Pioneers (Verona, Salzburg, Glyndebourne, Bregenz, Caracalla):</strong> In 1913, tenor Giovanni Zenatello staged Verdi's <em>Aida</em> inside the 1st-century Roman amphitheatre of <strong className="text-amber-200">Arena di Verona</strong>, inaugurating a major open-air festival before roughly 15,000 nightly spectators. In Rome, the imperial ruins of the <strong className="text-amber-200">Terme di Caracalla</strong> (1937) became the open-air summer venue for the Rome Opera and the site of the 1990 Three Tenors concert. Following World War I, Max Reinhardt, Hugo von Hofmannsthal, and Richard Strauss founded the <strong className="text-amber-200">Salzburger Festspiele</strong> (1920) as a cultural initiative intended to foster post-war European reconciliation. In England, John Christie and soprano Audrey Mildmay launched <strong className="text-amber-200">Glyndebourne</strong> (1934) on their Sussex estate, pairing ensemble-focused Mozart productions with countryside intervals. In Austria, the post-war <strong className="text-amber-200">Bregenzer Festspiele</strong> (1946) introduced a large floating stage (<em>Seebühne</em>) anchored in Lake Constance.
                </p>
                <p>
                  <strong className="text-amber-300">American Festivals & Tanglewood:</strong> In North America, summer festivals became important venues for modern opera and orchestral residencies. In Massachusetts, conductor Serge Koussevitzky and the Boston Symphony Orchestra established <strong className="text-amber-200">Tanglewood</strong> (1937/1940); in August 1946, Leonard Bernstein conducted the American premiere of Benjamin Britten's <em>Peter Grimes</em> in the Tanglewood Shed, establishing Britten's standing in North America. In New Mexico, John Crosby founded <strong className="text-amber-200">Santa Fe Opera</strong> (1957), building an open-air theatre oriented toward the Jemez Mountains that specialized in emerging singers, American premieres, and the stage works of Igor Stravinsky.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Historic Summer Stages:</span>
                <LandmarkJumpButton venueId="salzburg-festival" label="Salzburg Festival" city="Salzburg" year="1920" />
                <LandmarkJumpButton venueId="arena-di-verona" label="Arena di Verona" city="Verona" year="1913" />
                <LandmarkJumpButton venueId="terme-di-caracalla-rome" label="Terme di Caracalla" city="Rome" year="1937" />
                <LandmarkJumpButton venueId="glyndebourne-festival" label="Glyndebourne" city="Sussex" year="1934" />
                <LandmarkJumpButton venueId="tanglewood-music-center" label="Tanglewood" city="Lenox" year="1937" />
                <LandmarkJumpButton venueId="santa-fe-opera" label="Santa Fe Opera" city="Santa Fe" year="1957" />
                <LandmarkJumpButton venueId="bregenzer-festspiele" label="Bregenzer Festspiele" city="Bregenz" year="1946" />
              </div>
            </div>

            {/* Section 8: Modern & 21st-Century Opera */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-bold">8</span>
                  Modern & 21st-Century Opera: Minimalism, Living Repertoire & Global Stages
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">1970s–Present</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  <strong className="text-amber-300">The Minimalist Turn (Philip Glass):</strong> By the 1970s, post-war serialism had widened the gap between contemporary composition and general opera audiences. <strong className="text-amber-200">Philip Glass</strong> introduced repetitive minimalist procedures to the opera stage. His trilogy of portrait operas—<em>Einstein on the Beach</em> (1976), <em>Satyagraha</em> (1980), and <em>Akhnaten</em> (1984)—demonstrated that contemporary opera could attract wide audiences through repetitive rhythmic structures, sustained vocal writing, and large-scale staging.
                </p>
                <p>
                  <strong className="text-amber-300">Contemporary History & "CNN Opera":</strong> Collaborating with director Peter Sellars, <strong className="text-amber-200">John Adams</strong> treated recent political history on stage in <em>Nixon in China</em> (1987) and <em>Doctor Atomic</em> (2005). Concurrently, <strong className="text-amber-200">Jake Heggie</strong> composed <em>Dead Man Walking</em> (2000), which became one of the most widely produced American operas of the early 21st century.
                </p>
                <p>
                  <strong className="text-amber-300">21st-Century Repertoire & Diverse Voices:</strong> Contemporary opera continues to draw on varied stylistic traditions. Finnish composer <strong className="text-amber-200">Kaija Saariaho</strong> brought spectralist orchestration to the stage with <em>L'Amour de loin</em> (2000), while British composers <strong className="text-amber-200">Thomas Adès</strong> (<em>The Tempest</em>) and <strong className="text-amber-200">George Benjamin</strong> (<em>Written on Skin</em>, 2012) added widely staged works to the repertoire. In September 2021, jazz trumpeter and composer <strong className="text-amber-200">Terence Blanchard</strong>'s <em>Fire Shut Up in My Bones</em> became the first opera by a Black composer staged by the Metropolitan Opera, opening to strong critical and box-office reception.
                </p>
                <p>
                  <strong className="text-amber-300">Contemporary Civic Architecture:</strong> Over the past half-century, major civic commissions produced distinctive modern opera buildings, including Jørn Utzon's UNESCO-inscribed <strong className="text-amber-200">Sydney Opera House</strong> (1973), Carlos Ott's <strong className="text-amber-200">Opéra Bastille</strong> (1989) in Paris, and Zaha Hadid's <strong className="text-amber-200">Guangzhou Opera House</strong> (2010) in China.
                </p>
                <p>
                  <strong className="text-amber-300">The Digital Broadcast Revolution:</strong> In December 2006, the Met launched <em>The Met: Live in HD</em>, using high-definition satellite transmissions to beam live performances directly to cinema screens worldwide. Now reaching over 2,200 cinemas in 70 nations, live digital streaming has democratized operatic performance, establishing a truly global community of listeners.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs font-cinzel text-amber-300 uppercase tracking-wider mr-1">Modern & Global Landmarks:</span>
                <LandmarkJumpButton venueId="metropolitan-opera" label="Metropolitan Opera (Lincoln Center)" city="New York" year="1966" />
                <LandmarkJumpButton venueId="sydney-opera-house" label="Sydney Opera House" city="Sydney" year="1973" />
                <LandmarkJumpButton venueId="opera-bastille" label="Opéra Bastille" city="Paris" year="1989" />
                <LandmarkJumpButton venueId="guangzhou-opera-house" label="Guangzhou Opera House" city="Guangzhou" year="2010" />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATLAS GUIDE & TIERS */}
        {activeTab === 'guide' && (
          <div className="space-y-4 text-left overflow-y-auto pr-1">
            {/* Top Row: About the Map & Navigation Tips Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Overview */}
              <div className="bg-[#20324c] border border-slate-700/70 p-3 rounded-lg space-y-1 flex flex-col justify-center">
                <h3 className="font-cinzel text-xs md:text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Landmark className="h-4 w-4 text-amber-400" /> About The World of Opera
                </h3>
                <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-garamond">
                  An illustrated cartography of historical opera houses, landmark world premieres, and summer classical festivals spanning antiquity to the modern era across {tierCounts[1] + tierCounts[2] + tierCounts[3] + tierCounts[4] + tierCounts[5]} stages and historical sites. Every venue is located at its geographic coordinates and classified into five architectural and institutional categories.
                </p>
              </div>

              {/* Navigation Tips */}
              <div className="bg-[#20324c] border border-slate-700/70 p-3 rounded-lg space-y-1 flex flex-col justify-center">
                <h3 className="font-cinzel text-xs md:text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Music className="h-4 w-4 text-amber-400" /> Navigation & Search Tips
                </h3>
                <ul className="text-xs md:text-sm text-slate-200 space-y-0.5 font-garamond list-disc list-inside">
                  <li>
                    <strong className="text-amber-200">Globe Navigation:</strong> Drag to rotate, scroll to zoom. Pins scale dynamically with responsive camera framing.
                  </li>
                  <li>
                    <strong className="text-amber-200">Venue Dossiers:</strong> Click any pin or directory entry to inspect architectural specs and world premieres.
                  </li>
                  <li>
                    <strong className="text-amber-200">Historical Palaces:</strong> Discover foundational 16th- and 17th-century birthplace palaces in Florence, Mantua, Venice, and Rome under Tier 5.
                  </li>
                  <li>
                    <strong className="text-amber-200">Composer Search:</strong> Search by composer ("Monteverdi", "Verdi", "Wagner", "Mozart") to locate premiere houses.
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Section: Classification Grid (5 Categories) */}
            <div className="space-y-2">
              <h3 className="font-cinzel text-xs md:text-sm font-bold text-amber-300 uppercase tracking-wider px-0.5">
                Cartographic Venue Classifications
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {/* Category 1 */}
                <div className="bg-[#20324c] border border-amber-500/50 p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-2 font-cinzel font-bold text-xs md:text-sm text-amber-300">
                    <TierPinIcon tier={1} className="w-4 h-4 shrink-0" />
                    <span>Global Premier Houses ({tierCounts[1]})</span>
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-200 leading-snug font-garamond">
                    Major international opera institutions with large-scale seasonal output, international casts, and extensive premiere histories by composers such as Verdi, Puccini, Wagner, Mozart, and Strauss.
                  </p>
                </div>

                {/* Category 2 */}
                <div className="bg-[#20324c] border border-red-500/50 p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-2 font-cinzel font-bold text-xs md:text-sm text-red-300">
                    <TierPinIcon tier={2} className="w-4 h-4 shrink-0" />
                    <span>Major Metropolitan & National ({tierCounts[2]})</span>
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-200 leading-snug font-garamond">
                    Principal civic, state, and national opera houses with year-round resident companies, dedicated pit orchestras, and full repertory seasons across major cultural centers.
                  </p>
                </div>

                {/* Category 3 */}
                <div className="bg-[#20324c] border border-emerald-500/50 p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-2 font-cinzel font-bold text-xs md:text-sm text-emerald-300">
                    <TierPinIcon tier={3} className="w-4 h-4 shrink-0" />
                    <span>Summer Classical Festivals ({tierCounts[3]})</span>
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-200 leading-snug font-garamond">
                    Seasonal destination festivals, open-air amphitheatres, and summer opera pavilions—such as the Salzburg Festival, Glyndebourne, Arena di Verona, Santa Fe Opera, Chorégies d'Orange, Bregenzer Festspiele, and Tanglewood.
                  </p>
                </div>

                {/* Category 4 */}
                <div className="bg-[#20324c] border border-sky-500/50 p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-2 font-cinzel font-bold text-xs md:text-sm text-sky-300">
                    <TierPinIcon tier={4} className="w-4 h-4 shrink-0" />
                    <span>Regional & Chamber Operas ({tierCounts[4]})</span>
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-200 leading-snug font-garamond">
                    Civic and regional companies operating in smaller historic theatres, municipal opera houses, and chamber stages—such as Teatro Amazonas in Manaus, Teatro Giuseppe Verdi in Busseto, Apollon Theatre in Syros, Buxton Opera House, and Warsaw Chamber Opera.
                  </p>
                </div>

                {/* Category 5 */}
                <div className="bg-[#20324c] border border-purple-500/50 p-3 rounded-lg space-y-1 md:col-span-2 lg:col-span-2 xl:col-span-1">
                  <div className="flex items-center gap-2 font-cinzel font-bold text-xs md:text-sm text-purple-300">
                    <TierPinIcon tier={5} className="w-4 h-4 shrink-0" />
                    <span>Historic & Royal Court Theatres ({tierCounts[5]})</span>
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-200 leading-snug font-garamond">
                    Intact 16th- to 19th-century royal and princely court theatres, sovereign palaces, and early historical sites—including preserved court theatres with original wooden stage machinery (Český Krumlov, Drottningholm, Cuvilliés), royal residences (Schloss Neuschwanstein, Versailles, Schönbrunn), Renaissance birthplaces (Teatro Olimpico, Palazzo Pitti, Palazzo Ducale di Mantova), and early public stages (Teatro San Cassiano site, Teatro Malibran).
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SOURCES, CURATORIAL METHODOLOGY & INTELLECTUAL PROPERTY */}
        {activeTab === 'sources' && (
          <div className="space-y-4 text-left font-garamond text-slate-200 leading-relaxed overflow-y-auto pr-1">
            {/* Editorial Overview */}
            <div className="bg-[#20324c] border border-amber-500/40 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
                <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2">
                  <Library className="h-5 w-5 text-amber-400" />
                  Editorial & Verification Methodology
                </h3>
                <span className="text-xs font-cinzel text-amber-200/80 uppercase tracking-widest hidden sm:inline">Documentation Policy</span>
              </div>

              <div className="space-y-2.5 text-sm md:text-[15px]">
                <p>
                  <strong className="text-amber-300">Reference Compilation:</strong> All venue summaries and historical notes in <strong className="text-amber-200">The World of Opera</strong> are original reference entries compiled from public institutional archives, official theatre and festival histories, UNESCO World Heritage records, and standard musicological reference works.
                </p>
                <p>
                  <strong className="text-amber-300">Buildings vs. Institutional Lineage:</strong> Each entry's <em className="text-amber-100">Inaugurated</em> year records the opening of the listed building or festival stage (while company founding dates appear in the venue description when different). When an active company's landmark premiere took place in an earlier predecessor theatre, that predecessor building is explicitly identified in the premiere notes.
                </p>
                <p>
                  <strong className="text-amber-300">Scope of Quantitative Data:</strong> Seating capacities, dates, and architectural credits reflect published institutional figures and may vary across historical renovations and stage configurations. Unverified attributions are omitted rather than inferred.
                </p>
              </div>
            </div>

            {/* Reference Categories */}
            <div className="bg-[#20324c] border border-slate-700/80 rounded-xl p-4 md:p-5 space-y-3 shadow-md">
              <h3 className="font-cinzel text-base md:text-lg font-bold text-amber-300 flex items-center gap-2 border-b border-slate-700/60 pb-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                Primary Reference Types Consulted
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm">
                <div className="bg-[#19273c] border border-slate-700/80 p-3 rounded-lg space-y-1">
                  <div className="font-cinzel font-bold text-amber-300 text-xs uppercase tracking-wider">
                    Musicological Dictionaries & Catalogues
                  </div>
                  <p className="text-slate-300 font-garamond leading-snug">
                    Premiere dates, composers, and conductors cross-checked against standard musicological reference works and published composer catalogues.
                  </p>
                </div>

                <div className="bg-[#19273c] border border-slate-700/80 p-3 rounded-lg space-y-1">
                  <div className="font-cinzel font-bold text-amber-300 text-xs uppercase tracking-wider">
                    Institutional & Theatre Archives
                  </div>
                  <p className="text-slate-300 font-garamond leading-snug">
                    Building histories, capacities, and house chronologies drawn from official theatre, festival, and public performance archives (including the Metropolitan Opera Archives, Wiener Staatsoper Spielplanarchiv, and Archivio Storico Ricordi).
                  </p>
                </div>

                <div className="bg-[#19273c] border border-slate-700/80 p-3 rounded-lg space-y-1">
                  <div className="font-cinzel font-bold text-amber-300 text-xs uppercase tracking-wider">
                    Opera Associations & Directories
                  </div>
                  <p className="text-slate-300 font-garamond leading-snug">
                    Institutional classifications informed by international operatic directories and professional bodies including <strong className="text-slate-200">OPERA America</strong>, <strong className="text-slate-200">Opera Europa</strong>, and <strong className="text-slate-200">Operabase</strong>.
                  </p>
                </div>

                <div className="bg-[#19273c] border border-slate-700/80 p-3 rounded-lg space-y-1">
                  <div className="font-cinzel font-bold text-amber-300 text-xs uppercase tracking-wider">
                    Architectural & Heritage Registers
                  </div>
                  <p className="text-slate-300 font-garamond leading-snug">
                    Architects, styles, and preservation status cross-checked against national monument inventories (e.g., National Register of Historic Places, UK National Heritage List, Monuments Historiques, UNESCO World Heritage Centre).
                  </p>
                </div>
              </div>
            </div>

            {/* Outbound Links & Hyperlink Policy */}
            <div className="bg-[#20324c] border border-slate-700/80 rounded-xl p-4 md:p-5 space-y-2 shadow-md">
              <h3 className="font-cinzel text-xs md:text-sm font-bold text-amber-300 uppercase tracking-wider">
                External Website Hyperlinks Policy
              </h3>
              <p className="text-xs md:text-sm text-slate-300 font-garamond leading-relaxed">
                External website links embedded in venue dossiers are provided solely as outbound convenience hyperlinks directing users to the official, verified English portals of the respective theatre foundations, festival boards, and municipal operators. No content from external websites is mirrored, rehosted, or embedded as proprietary property.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

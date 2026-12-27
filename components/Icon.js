// One icon set: Phosphor, in its duotone weight.
//
// This used to be a hand-kept file of Lucide paths, one stroke weight, drawn
// thin — correct, and anonymous: every app built this year has the same line
// icons. Duotone is two tones of one colour, a quiet fill under a firm line,
// and in olive it is the thing that makes a screen read as MyPromo rather than
// as a template.
//
// The names are the app's own and did not change, so no screen had to: a
// call site still asks for `chev` or `swords`, and this file decides what that
// looks like. Imported from the `ssr` build, which carries no React context,
// so the same component draws in server components and client ones alike.

import {
  Archive, ArrowCounterClockwise, ArrowSquareOut, ArrowsClockwise, Atom, Baby, Bell, BookmarkSimple, BookOpenText, CalendarDots,
  CaretLeft, CaretRight, ChatCircle, ChatsCircle, Check, CheckCircle, ClockCountdown, CornersIn, CornersOut,
  Crosshair, Crown, Cube, DotsThree, DownloadSimple, Exam, Eye, EyeSlash, FileText, Fire, Flag, Flask, Gear, GoogleLogo, Heart,
  House, Image, Lightbulb, Lightning, ListBullets, LockSimple, MagnifyingGlass, MagnifyingGlassMinus, MagnifyingGlassPlus, MapPin,
  Microphone, MicrophoneSlash, Microscope, Minus, Notebook, Palette, PaperPlaneTilt, Person, Plus, Prohibit, ShareNetwork, ShieldCheck, SignOut, Sparkle, SpeakerHigh, Sword,
  Megaphone, Moon, Sun, Translate, Trash, Trophy, User, UserCheck, UserPlus, UsersThree, VideoCamera, VideoCameraSlash, Warning, X, XCircle,
  Stack, Target, Images, Play, Pause, Tag, Bone, Brain, Ear, Tooth, Hand, Heartbeat, Drop, Skull, Knife, ArrowsLeftRight,
  Highlighter, PenNib, Eraser, NoteBlank, SquaresFour, ArrowUUpLeft, AppleLogo,
} from '@phosphor-icons/react/dist/ssr';

const ICONS = {
  home: House, book: BookOpenText, archive: Archive, user: User, search: MagnifyingGlass,
  // `chev` points the way you go in a right-to-left screen, `chevR` the way back.
  chev: CaretLeft, chevR: CaretRight,
  play: Play, pause: Pause, tag: Tag,
  plus: Plus, minus: Minus, bell: Bell, heart: Heart, msg: ChatCircle, msgs: ChatsCircle,
  dots: DotsThree, clock: ClockCountdown, person: Person, flask: Flask, micro: Microscope,
  shield: ShieldCheck, atom: Atom, baby: Baby, alert: Warning, file: FileText,
  bookmark: BookmarkSimple, trash: Trash, settings: Gear, logout: SignOut, book2: Notebook,
  image: Image, send: PaperPlaneTilt, check: Check, x: X, quiz: Exam,
  zoomIn: MagnifyingGlassPlus, zoomOut: MagnifyingGlassMinus, expand: CornersOut, shrink: CornersIn,
  box: Cube, rotate: ArrowsClockwise, list: ListBullets, palette: Palette, focus: Crosshair,
  pin: MapPin, eye: Eye, eyeOff: EyeSlash, download: DownloadSimple, moon: Moon, sun: Sun, video: VideoCamera,
  award: Trophy, swords: Sword, calendar: CalendarDots, flame: Fire, crown: Crown, lock: LockSimple,
  sparkle: Sparkle, bulb: Lightbulb, external: ArrowSquareOut, again: ArrowCounterClockwise, bolt: Lightning, share: ShareNetwork,
  google: GoogleLogo, apple: AppleLogo, mic: Microphone, micOff: MicrophoneSlash, camOff: VideoCameraSlash, speaker: SpeakerHigh,
  // An answer marked: the circled forms, filled, so right and wrong read at a glance.
  right: CheckCircle, wrong: XCircle,
  friends: UsersThree, addFriend: UserPlus, friend: UserCheck, news: Megaphone,
  lang: Translate,
  flag: Flag, block: Prohibit,
  // The anatomy viewer's own: systems are a stack of layers, a quiz is a
  // target to touch, the drawings are pictures.
  layers: Stack, target: Target, images: Images, cut: Knife, swap: ArrowsLeftRight,
  bone: Bone, brain: Brain, ear: Ear, tooth: Tooth, hand: Hand, pulse: Heartbeat, drop: Drop, skull: Skull,
  // The reader's tools, for a lecture kept on the phone (components/PdfInk.js).
  highlight: Highlighter, pen: PenNib, eraser: Eraser, note: NoteBlank, pages: SquaresFour, undo: ArrowUUpLeft,
};

// A few read as a state rather than a picture, and a state wants the solid
// weight: a liked heart is filled.
const SOLID = { heartFill: Heart, right: CheckCircle, wrong: XCircle };

// …and a few are marks rather than pictures. A duotone caret fills its own
// triangle and reads as a heavy arrowhead; these want a clean line.
const LINE = new Set(['chev', 'chevR', 'x', 'check', 'plus', 'minus']);

// Arrows that point the way you go: in French the page reads left to right,
// so they turn round with it (globals.css, .flip-ltr).
const TURNS = new Set(['chev', 'chevR']);

export default function Icon({ name, size = 20, weight, stroke, className, ...rest }) {
  void stroke;   // the old line icons took a stroke width; duotone has none
  const Solid = SOLID[name];
  const Glyph = Solid || ICONS[name];
  if (!Glyph) return null;
  const w = Solid ? 'fill' : (weight || (LINE.has(name) ? 'bold' : 'duotone'));
  const cls = [className, TURNS.has(name) && 'flip-ltr'].filter(Boolean).join(' ') || undefined;
  return <Glyph size={size} weight={w} aria-hidden="true" className={cls} {...rest} />;
}

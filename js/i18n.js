// 밤빛 광안 — UI strings + NPC dialogue (KO/EN).
// NPCs are not quest givers: lines stay short and human; choices shift
// temperature — except 민주's counter, where one quiet choice buys ramyeon.

export const UI = {
  enterSub: {
    ko: '광안리의 밤을 천천히 걷는 짧은 산책',
    en: 'A short, slow walk through a Gwangalli night',
  },
  enterCta: { ko: '클릭해서 입장', en: 'Click to enter' },
  loading: { ko: '불을 켜는 중…', en: 'Lighting up…' },
  hintMove: { ko: 'A · D 걷기 Space 대화', en: 'A · D walk Space talk' },
  hintMoveTouch: { ko: '화면 가장자리 터치로 걷기 · 사람을 탭하면 대화', en: 'Hold screen edges to walk · tap someone to talk' },
  promptTalk: { ko: '대화', en: 'Talk' },
  replay: { ko: '다시 보기', en: 'Replay' },
  musicOn: '♪ ON',
  musicOff: '♪ OFF',
  cardClose: { ko: 'Space · 닫기', en: 'Space · Close' },
  photoCaption: { ko: '이도겸이 방금 찍은 사진', en: 'The frame Dogyeom just took' },
  ramenCaption: { ko: '광안마트 컵라면 — 바닷바람 반찬', en: 'Store cup ramyeon — sea breeze on the side' },
};

export const CHARACTERS = {
  harin: { name: { ko: '윤하린', en: 'Yoon Harin' } },
  dogyeom: { name: { ko: '이도겸', en: 'Lee Dogyeom' } },
  minju: { name: { ko: '최민주', en: 'Choi Minju' } },
};

// Script node types:
//  { line: {ko,en} }
//  { choice: [{ko,en},{ko,en}] }
//  { branch: [{ko,en},{ko,en}], flags?: [flagOrNull, flagOrNull] }
// Flags collected during a conversation are handed to onClose.
export const DIALOGUE = {
  harin: {
    first: [
      { line: { ko: '밤에는 소리가 멀리 가요. 그래서 여기선 일부러 작게 불러요.', en: 'Sound carries far at night. So here, I sing quietly on purpose.' } },
      { choice: [
        { ko: '듣기 좋았어요.', en: 'I liked it.' },
        { ko: '무슨 노래예요?', en: "What's the song?" },
      ] },
      { branch: [
        { ko: '다행이네요. 오늘은 파도가 반주를 잘해 주는 날이라.', en: 'Glad to hear. The waves are keeping good rhythm tonight.' },
        { ko: '「광안리 바다 끝에」. …제목만 크고, 아직 미완성이에요.', en: '"At the End of Gwangalli Sea." …Big title, still unfinished.' },
      ] },
      { line: { ko: '천천히 걷다 가요. 오늘은 바다가 순해서.', en: "Walk slow tonight. The sea's being gentle." } },
    ],
    revisit: [
      { ko: '한 곡 더는… 끝까지 듣는 사람한테만요.', en: 'One more song… only for those who stay to the end.' },
      { ko: '목은 안 쉬었어요. 걱정 말고 들어요.', en: "My voice is fine. Don't worry — just listen." },
    ],
  },
  dogyeom: {
    first: [
      { line: { ko: '쉿— 방금 다리 불빛이 물 위에서 한 번 접혔어요. 봤어요?', en: 'Shh— the bridge light just folded on the water. Did you see it?' } },
      { choice: [
        { ko: '놓쳤어요.', en: 'Missed it.' },
        { ko: '봤어요.', en: 'I saw it.' },
      ] },
      { branch: [
        { ko: '괜찮아요. 놓친 걸 아는 사람이 다음엔 제일 먼저 봐요.', en: "That's fine. The one who knows they missed it sees it first next time." },
        { ko: '그럼 오늘 밤 필름은 손해 안 봤네요.', en: "Then tonight's film wasn't wasted." },
      ] },
      { line: { ko: '마침 방금 찍은 게 잘 나왔어요. …보여드릴게요.', en: 'The one I just took came out right. …Here, look.' }, flag: 'showPhoto' },
    ],
    revisit: [
      { ko: '물색이 아까보다 짙어요. 지금이 제일 좋은 시간이에요.', en: 'The water runs deeper than before. This is the best hour.' },
      { ko: '아까 그 사진, 한 번 더 볼래요?', en: 'Want another look at that frame?', flag: 'showPhoto' },
    ],
  },
  minju: {
    first: [
      { line: { ko: '어서 오세— 아, 손님은 아니구나. 산책 중이에요?', en: 'Welcome t— ah, not a customer. Out for a walk?' } },
      { choice: [
        { ko: '네, 그냥 걷는 중이에요.', en: 'Yeah, just walking.' },
        { ko: '밤 근무 안 힘들어요?', en: 'Long night shift?' },
      ] },
      { branch: [
        { ko: '좋을 때네요. 전 이 풍경을 시급으로 보고 있어요.', en: 'Nice. I get paid by the hour to watch this view.' },
        { ko: '바다 보이는 야간이면… 반은 힘들고 반은 봐줄 만해요.', en: 'A night shift with a sea view… half hard, half worth it.' },
      ] },
      { line: { ko: '출출하면 컵라면 있어요. 밖 테이블이 국룰이에요, 바람이 반찬이라.', en: "If you're hungry, there's cup ramyeon. The outside table's the rule — the wind's a side dish." } },
      { choice: [
        { ko: '컵라면 하나 주세요.', en: "One cup ramyeon, please." },
        { ko: '구경만 할게요.', en: "Just looking tonight." },
      ] },
      { branch: [
        { ko: '3,500원이요. …테이블 자리는 서비스예요.', en: "That's 3,500 won. …The table seat is on the house." },
        { ko: '네. 야경은 공짜니까 천천히 봐요.', en: "Sure. The view's free — take your time." },
      ], flags: ['buyRamen', null] },
    ],
    // shown instead of `first` once the player already bought ramyeon
    revisit: [
      { ko: '아직 안 갔네요? 뭐… 여기가 그런 데죠.', en: "Still here? Well… it's that kind of place." },
      { ko: '라면 어땠어요? 그 자리가 국물 맛의 절반이에요.', en: 'How was the ramyeon? That seat is half the flavor.' },
    ],
    // revisit while NOT yet bought: one line + the counter choice again
    revisitBuy: [
      { line: { ko: '또 왔네요. …출출해진 얼굴인데.', en: "Back again. …You look a little hungry." } },
      { choice: [
        { ko: '컵라면 하나 주세요.', en: 'One cup ramyeon, please.' },
        { ko: '아직요. 좀 더 걷고요.', en: 'Not yet. One more lap.' },
      ] },
      { branch: [
        { ko: '3,500원이요. 물은 부어 드릴게요.', en: "3,500 won. I'll pour the water for you." },
        { ko: '밤바람이 시장기를 만들어 줄 거예요.', en: 'The night wind will work up your appetite.' },
      ], flags: ['buyRamen', null] },
    ],
  },
};

let lang = localStorage.getItem('gw-lang') || 'ko';

export function getLang() { return lang; }

export function setLang(l) {
  lang = l;
  localStorage.setItem('gw-lang', l);
}

export function pick(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] ?? obj.ko ?? '';
}

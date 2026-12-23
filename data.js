/* 英语小星球 · 学习内容数据
 * 12 颗主题星球：26 个英文字母（4 颗字母星球）+ 66 个小学入门高频词（8 颗主题星球）。
 * 发音由浏览器语音合成实时朗读，不需要任何外部音频文件。
 */
const STAGES = [
  { id: 'learn', name: '学一学', icon: '📖', desc: '听发音，认单词', color: '#6C63FF' },
  { id: 'listen', name: '听一听', icon: '👂', desc: '听单词，选图片', color: '#2BA8D9' },
  { id: 'match', name: '连一连', icon: '🧩', desc: '单词和图片配对', color: '#F08A3C' },
  { id: 'speak', name: '开口说', icon: '🎤', desc: '大声跟读，勇敢开口', color: '#E4589A' }
];

const UNITS = [
  {
    id: 'letters-ag', name: '字母星球 A–G', en: 'Letters A–G', icon: '🔤', kind: 'letters',
    color: '#4A9FF5', dark: '#1E6BB8', soft: '#EAF5FF', border: '#C6E4FF',
    blurb: '认识 A 到 G 的大小写和例词', sticker: '🔤', stickerName: '字母启蒙徽章',
    words: [
      { id: 'letter-a', kind: 'letter', en: 'A', lower: 'a', zh: '字母 A', phonetic: '/eɪ/', visual: 'letter', color: '#FF6B6B', emoji: '🍎', exampleEn: 'apple', exampleZh: '苹果', sentence: 'A is for apple.', sentenceZh: 'A 代表 apple（苹果）。' },
      { id: 'letter-b', kind: 'letter', en: 'B', lower: 'b', zh: '字母 B', phonetic: '/biː/', visual: 'letter', color: '#FF9F43', emoji: '⚽', exampleEn: 'ball', exampleZh: '球', sentence: 'B is for ball.', sentenceZh: 'B 代表 ball（球）。' },
      { id: 'letter-c', kind: 'letter', en: 'C', lower: 'c', zh: '字母 C', phonetic: '/siː/', visual: 'letter', color: '#E0A100', emoji: '🐱', exampleEn: 'cat', exampleZh: '猫', sentence: 'C is for cat.', sentenceZh: 'C 代表 cat（猫）。' },
      { id: 'letter-d', kind: 'letter', en: 'D', lower: 'd', zh: '字母 D', phonetic: '/diː/', visual: 'letter', color: '#27B574', emoji: '🐶', exampleEn: 'dog', exampleZh: '狗', sentence: 'D is for dog.', sentenceZh: 'D 代表 dog（狗）。' },
      { id: 'letter-e', kind: 'letter', en: 'E', lower: 'e', zh: '字母 E', phonetic: '/iː/', visual: 'letter', color: '#1FA9BC', emoji: '🥚', exampleEn: 'egg', exampleZh: '鸡蛋', sentence: 'E is for egg.', sentenceZh: 'E 代表 egg（鸡蛋）。' },
      { id: 'letter-f', kind: 'letter', en: 'F', lower: 'f', zh: '字母 F', phonetic: '/ef/', visual: 'letter', color: '#3B82F6', emoji: '🐟', exampleEn: 'fish', exampleZh: '鱼', sentence: 'F is for fish.', sentenceZh: 'F 代表 fish（鱼）。' },
      { id: 'letter-g', kind: 'letter', en: 'G', lower: 'g', zh: '字母 G', phonetic: '/dʒiː/', visual: 'letter', color: '#7459F5', emoji: '🍇', exampleEn: 'grape', exampleZh: '葡萄', sentence: 'G is for grape.', sentenceZh: 'G 代表 grape（葡萄）。' }
    ]
  },
  {
    id: 'letters-hn', name: '字母星球 H–N', en: 'Letters H–N', icon: '📚', kind: 'letters',
    color: '#8E6BF5', dark: '#5335B8', soft: '#F1EDFF', border: '#DAD0FF',
    blurb: 'H 到 N，边听边认大小写', sticker: '📚', stickerName: '字母小书虫',
    words: [
      { id: 'letter-h', kind: 'letter', en: 'H', lower: 'h', zh: '字母 H', phonetic: '/eɪtʃ/', visual: 'letter', color: '#B155E8', emoji: '👒', exampleEn: 'hat', exampleZh: '帽子', sentence: 'H is for hat.', sentenceZh: 'H 代表 hat（帽子）。' },
      { id: 'letter-i', kind: 'letter', en: 'I', lower: 'i', zh: '字母 I', phonetic: '/aɪ/', visual: 'letter', color: '#E555A8', emoji: '🍦', exampleEn: 'ice cream', exampleZh: '冰淇淋', sentence: 'I is for ice cream.', sentenceZh: 'I 代表 ice cream（冰淇淋）。' },
      { id: 'letter-j', kind: 'letter', en: 'J', lower: 'j', zh: '字母 J', phonetic: '/dʒeɪ/', visual: 'letter', color: '#F0645A', emoji: '🧃', exampleEn: 'juice', exampleZh: '果汁', sentence: 'J is for juice.', sentenceZh: 'J 代表 juice（果汁）。' },
      { id: 'letter-k', kind: 'letter', en: 'K', lower: 'k', zh: '字母 K', phonetic: '/keɪ/', visual: 'letter', color: '#FF9F43', emoji: '🪁', exampleEn: 'kite', exampleZh: '风筝', sentence: 'K is for kite.', sentenceZh: 'K 代表 kite（风筝）。' },
      { id: 'letter-l', kind: 'letter', en: 'L', lower: 'l', zh: '字母 L', phonetic: '/el/', visual: 'letter', color: '#27B574', emoji: '🦁', exampleEn: 'lion', exampleZh: '狮子', sentence: 'L is for lion.', sentenceZh: 'L 代表 lion（狮子）。' },
      { id: 'letter-m', kind: 'letter', en: 'M', lower: 'm', zh: '字母 M', phonetic: '/em/', visual: 'letter', color: '#1FA9BC', emoji: '🌙', exampleEn: 'moon', exampleZh: '月亮', sentence: 'M is for moon.', sentenceZh: 'M 代表 moon（月亮）。' },
      { id: 'letter-n', kind: 'letter', en: 'N', lower: 'n', zh: '字母 N', phonetic: '/en/', visual: 'letter', color: '#3B82F6', emoji: '👃', exampleEn: 'nose', exampleZh: '鼻子', sentence: 'N is for nose.', sentenceZh: 'N 代表 nose（鼻子）。' }
    ]
  },
  {
    id: 'letters-ot', name: '字母星球 O–T', en: 'Letters O–T', icon: '🔠', kind: 'letters',
    color: '#F06292', dark: '#B32E5C', soft: '#FFF0F5', border: '#FFD0DF',
    blurb: 'O 到 T，跟着节奏读字母', sticker: '🎵', stickerName: '字母歌唱家',
    words: [
      { id: 'letter-o', kind: 'letter', en: 'O', lower: 'o', zh: '字母 O', phonetic: '/oʊ/', visual: 'letter', color: '#FF9138', emoji: '🍊', exampleEn: 'orange', exampleZh: '橙子', sentence: 'O is for orange.', sentenceZh: 'O 代表 orange（橙子）。' },
      { id: 'letter-p', kind: 'letter', en: 'P', lower: 'p', zh: '字母 P', phonetic: '/piː/', visual: 'letter', color: '#7459F5', emoji: '🐼', exampleEn: 'panda', exampleZh: '熊猫', sentence: 'P is for panda.', sentenceZh: 'P 代表 panda（熊猫）。' },
      { id: 'letter-q', kind: 'letter', en: 'Q', lower: 'q', zh: '字母 Q', phonetic: '/kjuː/', visual: 'letter', color: '#B155E8', emoji: '👸', exampleEn: 'queen', exampleZh: '女王', sentence: 'Q is for queen.', sentenceZh: 'Q 代表 queen（女王）。' },
      { id: 'letter-r', kind: 'letter', en: 'R', lower: 'r', zh: '字母 R', phonetic: '/ɑːr/', visual: 'letter', color: '#E555A8', emoji: '🐰', exampleEn: 'rabbit', exampleZh: '兔子', sentence: 'R is for rabbit.', sentenceZh: 'R 代表 rabbit（兔子）。' },
      { id: 'letter-s', kind: 'letter', en: 'S', lower: 's', zh: '字母 S', phonetic: '/es/', visual: 'letter', color: '#E0A100', emoji: '☀️', exampleEn: 'sun', exampleZh: '太阳', sentence: 'S is for sun.', sentenceZh: 'S 代表 sun（太阳）。' },
      { id: 'letter-t', kind: 'letter', en: 'T', lower: 't', zh: '字母 T', phonetic: '/tiː/', visual: 'letter', color: '#F0645A', emoji: '🐯', exampleEn: 'tiger', exampleZh: '老虎', sentence: 'T is for tiger.', sentenceZh: 'T 代表 tiger（老虎）。' }
    ]
  },
  {
    id: 'letters-uz', name: '字母星球 U–Z', en: 'Letters U–Z', icon: '🔡', kind: 'letters',
    color: '#E8A317', dark: '#946000', soft: '#FFF7E0', border: '#FFE3A6',
    blurb: 'U 到 Z，集齐 26 个字母', sticker: '🏅', stickerName: '字母小冠军',
    words: [
      { id: 'letter-u', kind: 'letter', en: 'U', lower: 'u', zh: '字母 U', phonetic: '/juː/', visual: 'letter', color: '#27B574', emoji: '☂️', exampleEn: 'umbrella', exampleZh: '雨伞', sentence: 'U is for umbrella.', sentenceZh: 'U 代表 umbrella（雨伞）。' },
      { id: 'letter-v', kind: 'letter', en: 'V', lower: 'v', zh: '字母 V', phonetic: '/viː/', visual: 'letter', color: '#3B82F6', emoji: '🎻', exampleEn: 'violin', exampleZh: '小提琴', sentence: 'V is for violin.', sentenceZh: 'V 代表 violin（小提琴）。' },
      { id: 'letter-w', kind: 'letter', en: 'W', lower: 'w', zh: '字母 W', phonetic: '/ˈdʌbəljuː/', visual: 'letter', color: '#1FA9BC', emoji: '🍉', exampleEn: 'watermelon', exampleZh: '西瓜', sentence: 'W is for watermelon.', sentenceZh: 'W 代表 watermelon（西瓜）。' },
      { id: 'letter-x', kind: 'letter', en: 'X', lower: 'x', zh: '字母 X', phonetic: '/eks/', visual: 'letter', color: '#7459F5', emoji: '📦', exampleEn: 'box', exampleZh: '盒子', sentence: 'X is for box.', sentenceZh: 'X 代表 box（盒子）。' },
      { id: 'letter-y', kind: 'letter', en: 'Y', lower: 'y', zh: '字母 Y', phonetic: '/waɪ/', visual: 'letter', color: '#E555A8', emoji: '🪀', exampleEn: 'yo-yo', exampleZh: '溜溜球', sentence: 'Y is for yo-yo.', sentenceZh: 'Y 代表 yo-yo（溜溜球）。' },
      { id: 'letter-z', kind: 'letter', en: 'Z', lower: 'z', zh: '字母 Z', phonetic: '/ziː/', visual: 'letter', color: '#A8684A', emoji: '🦓', exampleEn: 'zebra', exampleZh: '斑马', sentence: 'Z is for zebra.', sentenceZh: 'Z 代表 zebra（斑马）。' }
    ]
  },
  {
    id: 'colors', name: '颜色星球', en: 'Colors', icon: '🎨',
    color: '#FF7B6B', dark: '#C94836', soft: '#FFF0EC', border: '#FFD3CA',
    blurb: '红橙黄绿，说出彩虹的颜色', sticker: '🌈', stickerName: '彩虹徽章',
    words: [
      { id: 'red', en: 'red', zh: '红色', phonetic: '/red/', visual: 'swatch', color: '#FF5A5F', sentence: "It's red.", sentenceZh: '它是红色的。' },
      { id: 'yellow', en: 'yellow', zh: '黄色', phonetic: '/ˈjeloʊ/', visual: 'swatch', color: '#FFD43B', sentence: "It's yellow.", sentenceZh: '它是黄色的。' },
      { id: 'blue', en: 'blue', zh: '蓝色', phonetic: '/bluː/', visual: 'swatch', color: '#3B9EFF', sentence: "It's blue.", sentenceZh: '它是蓝色的。' },
      { id: 'green', en: 'green', zh: '绿色', phonetic: '/ɡriːn/', visual: 'swatch', color: '#35C97A', sentence: "It's green.", sentenceZh: '它是绿色的。' },
      { id: 'orange', en: 'orange', zh: '橙色', phonetic: '/ˈɔːrɪndʒ/', visual: 'swatch', color: '#FF9138', sentence: "It's orange.", sentenceZh: '它是橙色的。' },
      { id: 'purple', en: 'purple', zh: '紫色', phonetic: '/ˈpɜːrpl/', visual: 'swatch', color: '#9B6BFF', sentence: "It's purple.", sentenceZh: '它是紫色的。' },
      { id: 'pink', en: 'pink', zh: '粉色', phonetic: '/pɪŋk/', visual: 'swatch', color: '#FF7FB6', sentence: "It's pink.", sentenceZh: '它是粉色的。' },
      { id: 'brown', en: 'brown', zh: '棕色', phonetic: '/braʊn/', visual: 'swatch', color: '#A8684A', sentence: "It's brown.", sentenceZh: '它是棕色的。' }
    ]
  },
  {
    id: 'animals', name: '动物星球', en: 'Animals', icon: '🐾',
    color: '#FFB648', dark: '#A86200', soft: '#FFF6E3', border: '#FFE1AC',
    blurb: '和可爱的小动物做朋友', sticker: '🐼', stickerName: '熊猫徽章',
    words: [
      { id: 'cat', en: 'cat', zh: '猫', phonetic: '/kæt/', emoji: '🐱', sentence: "It's a cat.", sentenceZh: '它是一只猫。' },
      { id: 'dog', en: 'dog', zh: '狗', phonetic: '/dɒɡ/', emoji: '🐶', sentence: "It's a dog.", sentenceZh: '它是一只狗。' },
      { id: 'bird', en: 'bird', zh: '鸟', phonetic: '/bɜːrd/', emoji: '🐦', sentence: "It's a bird.", sentenceZh: '它是一只鸟。' },
      { id: 'fish', en: 'fish', zh: '鱼', phonetic: '/fɪʃ/', emoji: '🐟', sentence: "It's a fish.", sentenceZh: '它是一条鱼。' },
      { id: 'rabbit', en: 'rabbit', zh: '兔子', phonetic: '/ˈræbɪt/', emoji: '🐰', sentence: "It's a rabbit.", sentenceZh: '它是一只兔子。' },
      { id: 'panda', en: 'panda', zh: '熊猫', phonetic: '/ˈpændə/', emoji: '🐼', sentence: "It's a panda.", sentenceZh: '它是一只熊猫。' },
      { id: 'monkey', en: 'monkey', zh: '猴子', phonetic: '/ˈmʌŋki/', emoji: '🐵', sentence: "It's a monkey.", sentenceZh: '它是一只猴子。' },
      { id: 'elephant', en: 'elephant', zh: '大象', phonetic: '/ˈelɪfənt/', emoji: '🐘', sentence: "It's an elephant.", sentenceZh: '它是一头大象。' }
    ]
  },
  {
    id: 'fruits', name: '水果星球', en: 'Fruits', icon: '🍓',
    color: '#FF7FA8', dark: '#BE3C6B', soft: '#FFF0F5', border: '#FFD0DF',
    blurb: '甜甜的水果，一口一个单词', sticker: '🍉', stickerName: '西瓜徽章',
    words: [
      { id: 'apple', en: 'apple', zh: '苹果', phonetic: '/ˈæpl/', emoji: '🍎', sentence: "It's an apple.", sentenceZh: '这是一个苹果。' },
      { id: 'banana', en: 'banana', zh: '香蕉', phonetic: '/bəˈnænə/', emoji: '🍌', sentence: "It's a banana.", sentenceZh: '这是一个香蕉。' },
      { id: 'orange', en: 'orange', zh: '橙子', phonetic: '/ˈɒrɪndʒ/', emoji: '🍊', sentence: "It's an orange.", sentenceZh: '这是一个橙子。' },
      { id: 'grape', en: 'grape', zh: '葡萄', phonetic: '/ɡreɪp/', emoji: '🍇', sentence: "It's a grape.", sentenceZh: '这是一颗葡萄。' },
      { id: 'strawberry', en: 'strawberry', zh: '草莓', phonetic: '/ˈstrɔːberi/', emoji: '🍓', sentence: "It's a strawberry.", sentenceZh: '这是一颗草莓。' },
      { id: 'watermelon', en: 'watermelon', zh: '西瓜', phonetic: '/ˈwɔːtərmelən/', emoji: '🍉', sentence: "It's a watermelon.", sentenceZh: '这是一个西瓜。' },
      { id: 'pear', en: 'pear', zh: '梨', phonetic: '/per/', emoji: '🍐', sentence: "It's a pear.", sentenceZh: '这是一个梨。' },
      { id: 'peach', en: 'peach', zh: '桃子', phonetic: '/piːtʃ/', emoji: '🍑', sentence: "It's a peach.", sentenceZh: '这是一个桃子。' }
    ]
  },
  {
    id: 'numbers', name: '数字星球', en: 'Numbers', icon: '🔢',
    color: '#6C8BFF', dark: '#3A55C9', soft: '#EEF2FF', border: '#CFD9FF',
    blurb: '数一数，从 one 到 ten', sticker: '🚀', stickerName: '火箭徽章',
    words: [
      { id: 'one', en: 'one', zh: '一', phonetic: '/wʌn/', visual: 'number', num: 1, color: '#FF6B6B', sentence: 'I see one star.', sentenceZh: '我看见一颗星星。' },
      { id: 'two', en: 'two', zh: '二', phonetic: '/tuː/', visual: 'number', num: 2, color: '#FF9F43', sentence: 'I see two stars.', sentenceZh: '我看见两颗星星。' },
      { id: 'three', en: 'three', zh: '三', phonetic: '/θriː/', visual: 'number', num: 3, color: '#E0A100', sentence: 'I see three stars.', sentenceZh: '我看见三颗星星。' },
      { id: 'four', en: 'four', zh: '四', phonetic: '/fɔːr/', visual: 'number', num: 4, color: '#27B574', sentence: 'I see four stars.', sentenceZh: '我看见四颗星星。' },
      { id: 'five', en: 'five', zh: '五', phonetic: '/faɪv/', visual: 'number', num: 5, color: '#1FA9BC', sentence: 'I see five stars.', sentenceZh: '我看见五颗星星。' },
      { id: 'six', en: 'six', zh: '六', phonetic: '/sɪks/', visual: 'number', num: 6, color: '#3B82F6', sentence: 'I see six stars.', sentenceZh: '我看见六颗星星。' },
      { id: 'seven', en: 'seven', zh: '七', phonetic: '/ˈsevn/', visual: 'number', num: 7, color: '#7459F5', sentence: 'I see seven stars.', sentenceZh: '我看见七颗星星。' },
      { id: 'eight', en: 'eight', zh: '八', phonetic: '/eɪt/', visual: 'number', num: 8, color: '#B155E8', sentence: 'I see eight stars.', sentenceZh: '我看见八颗星星。' },
      { id: 'nine', en: 'nine', zh: '九', phonetic: '/naɪn/', visual: 'number', num: 9, color: '#E555A8', sentence: 'I see nine stars.', sentenceZh: '我看见九颗星星。' },
      { id: 'ten', en: 'ten', zh: '十', phonetic: '/ten/', visual: 'number', num: 10, color: '#F0645A', sentence: 'I see ten stars.', sentenceZh: '我看见十颗星星。' }
    ]
  },
  {
    id: 'body', name: '身体星球', en: 'Body', icon: '🖐️',
    color: '#38C9A5', dark: '#0F8168', soft: '#E9FBF5', border: '#BEEFE1',
    blurb: '动动小手小脚，边说边做', sticker: '🤸', stickerName: '活力徽章',
    words: [
      { id: 'head', en: 'head', zh: '头', phonetic: '/hed/', emoji: '🙂', sentence: 'I have one head.', sentenceZh: '我有一个头。' },
      { id: 'eye', en: 'eye', zh: '眼睛', phonetic: '/aɪ/', emoji: '👁️', sentence: 'I have two eyes.', sentenceZh: '我有两只眼睛。' },
      { id: 'ear', en: 'ear', zh: '耳朵', phonetic: '/ɪr/', emoji: '👂', sentence: 'I have two ears.', sentenceZh: '我有两只耳朵。' },
      { id: 'nose', en: 'nose', zh: '鼻子', phonetic: '/noʊz/', emoji: '👃', sentence: 'I have one nose.', sentenceZh: '我有一个鼻子。' },
      { id: 'mouth', en: 'mouth', zh: '嘴巴', phonetic: '/maʊθ/', emoji: '👄', sentence: 'I have one mouth.', sentenceZh: '我有一张嘴巴。' },
      { id: 'hand', en: 'hand', zh: '手', phonetic: '/hænd/', emoji: '✋', sentence: 'I have two hands.', sentenceZh: '我有两只手。' },
      { id: 'foot', en: 'foot', zh: '脚', phonetic: '/fʊt/', emoji: '🦶', sentence: 'I have two feet.', sentenceZh: '我有两只脚。' },
      { id: 'leg', en: 'leg', zh: '腿', phonetic: '/leɡ/', emoji: '🦵', sentence: 'I have two legs.', sentenceZh: '我有两条腿。' }
    ]
  },
  {
    id: 'family', name: '家人星球', en: 'Family', icon: '🏠',
    color: '#FF9A62', dark: '#B65323', soft: '#FFF3EB', border: '#FFD5BF',
    blurb: '介绍你最喜欢的家人', sticker: '🏡', stickerName: '温暖小家',
    words: [
      { id: 'mom', en: 'mom', zh: '妈妈', phonetic: '/mɑːm/', emoji: '👩', sentence: 'This is my mom.', sentenceZh: '这是我的妈妈。' },
      { id: 'dad', en: 'dad', zh: '爸爸', phonetic: '/dæd/', emoji: '👨', sentence: 'This is my dad.', sentenceZh: '这是我的爸爸。' },
      { id: 'grandma', en: 'grandma', zh: '奶奶/外婆', phonetic: '/ˈɡrænmɑː/', emoji: '👵', sentence: 'This is my grandma.', sentenceZh: '这是我的奶奶。' },
      { id: 'grandpa', en: 'grandpa', zh: '爷爷/外公', phonetic: '/ˈɡrænpɑː/', emoji: '👴', sentence: 'This is my grandpa.', sentenceZh: '这是我的爷爷。' },
      { id: 'sister', en: 'sister', zh: '姐姐/妹妹', phonetic: '/ˈsɪstər/', emoji: '👧', sentence: 'This is my sister.', sentenceZh: '这是我的姐姐。' },
      { id: 'brother', en: 'brother', zh: '哥哥/弟弟', phonetic: '/ˈbrʌðər/', emoji: '👦', sentence: 'This is my brother.', sentenceZh: '这是我的哥哥。' },
      { id: 'baby', en: 'baby', zh: '宝宝', phonetic: '/ˈbeɪbi/', emoji: '👶', sentence: 'This is a baby.', sentenceZh: '这是一个宝宝。' },
      { id: 'family', en: 'family', zh: '家庭', phonetic: '/ˈfæməli/', emoji: '👨‍👩‍👧‍👦', sentence: 'I love my family.', sentenceZh: '我爱我的家庭。' }
    ]
  },
  {
    id: 'school', name: '校园星球', en: 'School', icon: '🎒',
    color: '#7B8CFF', dark: '#4755C4', soft: '#F0F2FF', border: '#D3D9FF',
    blurb: '上学要用的小物品，一次认全', sticker: '✏️', stickerName: '文具徽章',
    words: [
      { id: 'book', en: 'book', zh: '书', phonetic: '/bʊk/', emoji: '📕', sentence: 'This is my book.', sentenceZh: '这是我的书。' },
      { id: 'pen', en: 'pen', zh: '钢笔', phonetic: '/pen/', emoji: '🖊️', sentence: 'This is my pen.', sentenceZh: '这是我的钢笔。' },
      { id: 'pencil', en: 'pencil', zh: '铅笔', phonetic: '/ˈpensl/', emoji: '✏️', sentence: 'This is my pencil.', sentenceZh: '这是我的铅笔。' },
      { id: 'bag', en: 'bag', zh: '书包', phonetic: '/bæɡ/', emoji: '🎒', sentence: 'This is my bag.', sentenceZh: '这是我的书包。' },
      { id: 'ruler', en: 'ruler', zh: '尺子', phonetic: '/ˈruːlər/', emoji: '📏', sentence: 'This is my ruler.', sentenceZh: '这是我的尺子。' },
      { id: 'crayon', en: 'crayon', zh: '蜡笔', phonetic: '/ˈkreɪən/', emoji: '🖍️', sentence: 'This is my crayon.', sentenceZh: '这是我的蜡笔。' },
      { id: 'chair', en: 'chair', zh: '椅子', phonetic: '/tʃer/', emoji: '🪑', sentence: 'This is my chair.', sentenceZh: '这是我的椅子。' },
      { id: 'notebook', en: 'notebook', zh: '笔记本', phonetic: '/ˈnoʊtbʊk/', emoji: '📓', sentence: 'This is my notebook.', sentenceZh: '这是我的笔记本。' }
    ]
  },
  {
    id: 'food', name: '美味星球', en: 'Food', icon: '🍰',
    color: '#E879C7', dark: '#A6378B', soft: '#FDF0FA', border: '#F8CEEB',
    blurb: '好吃的食物，用英语说出来', sticker: '🍩', stickerName: '甜甜圈徽章',
    words: [
      { id: 'milk', en: 'milk', zh: '牛奶', phonetic: '/mɪlk/', emoji: '🥛', sentence: 'I like milk.', sentenceZh: '我喜欢牛奶。' },
      { id: 'egg', en: 'egg', zh: '鸡蛋', phonetic: '/eɡ/', emoji: '🥚', sentence: 'I eat an egg.', sentenceZh: '我吃一个鸡蛋。' },
      { id: 'bread', en: 'bread', zh: '面包', phonetic: '/bred/', emoji: '🍞', sentence: 'I like bread.', sentenceZh: '我喜欢面包。' },
      { id: 'cake', en: 'cake', zh: '蛋糕', phonetic: '/keɪk/', emoji: '🍰', sentence: 'I like cake.', sentenceZh: '我喜欢蛋糕。' },
      { id: 'rice', en: 'rice', zh: '米饭', phonetic: '/raɪs/', emoji: '🍚', sentence: 'I like rice.', sentenceZh: '我喜欢米饭。' },
      { id: 'noodles', en: 'noodles', zh: '面条', phonetic: '/ˈnuːdlz/', emoji: '🍜', sentence: 'I like noodles.', sentenceZh: '我喜欢面条。' },
      { id: 'juice', en: 'juice', zh: '果汁', phonetic: '/dʒuːs/', emoji: '🧃', sentence: 'I like juice.', sentenceZh: '我喜欢果汁。' },
      { id: 'water', en: 'water', zh: '水', phonetic: '/ˈwɔːtər/', emoji: '💧', sentence: 'I drink water.', sentenceZh: '我喝水。' }
    ]
  }
];

/* 成长惊喜徽章：完成特定的小成就即可解锁 */
const BONUS_STICKERS = [
  { id: 'alphabet', emoji: '👑', name: '字母小博士', desc: '点亮全部 4 颗字母星球', color: '#5C8DFF', soft: '#EEF4FF', dark: '#1E4FA8' },
  { id: 'first-day', emoji: '🎯', name: '启航徽章', desc: '第一次达成每日小目标', color: '#FF9F43', soft: '#FFF4E2', dark: '#A85B00' },
  { id: 'speaker', emoji: '🎤', name: '开口小勇士', desc: '完成一次「开口说」', color: '#E4589A', soft: '#FDEFF6', dark: '#A62D69' },
  { id: 'streak3', emoji: '🔥', name: '坚持小星星', desc: '连续 3 天达成每日目标', color: '#FF6B5E', soft: '#FFF0EE', dark: '#B43A2F' },
  { id: 'perfect', emoji: '🏆', name: '三星小达人', desc: '让任意一颗星球点亮 3 颗星', color: '#E0A100', soft: '#FFF7DB', dark: '#8A6100' }
];

/* 首页“啵啵的小提醒”，每天轮换一条 */
const TIPS = [
  { title: '说错了也没关系', body: '英语是“玩”出来的。孩子敢开口，比一次就说对更重要。' },
  { title: '每天 10 分钟就够啦', body: '短时间、多次数，比一次学很久更容易记住。' },
  { title: '把英语带进生活', body: '吃香蕉时说 banana，看到小狗时说 dog，单词就活起来啦！' },
  { title: '先听，再跟读', body: '每个单词都可以点小喇叭反复听，听熟了再大声跟读。' },
  { title: '夸努力，不夸聪明', body: '“你刚才读了三遍，真坚持！”会让孩子更愿意继续尝试。' }
];

const ENCOURAGEMENTS = ['太棒了！', '真厉害！', '你真棒！', '好耳朵！', '答对啦！'];


/* 英语小星球 · 学习内容数据
 * 17 颗主题星球：
 *   - 4 颗字母星球：26 个英文字母（字母名 + 字母音 + 例词）
 *   - 5 颗自然拼读星球：40 个短元音 CVC 拼读词
 *   - 8 颗主题星球：66 个小学入门高频词
 * 每颗星球都配有一段功能句 / 小对话，可以听读，也可以分角色演一演。
 * 发音由浏览器语音合成实时朗读，不需要任何外部音频文件。
 */
/* =========================================================
   语篇阅读：17 颗星球各有一篇小语篇 + 一个小问答
   每篇 4–6 句，点任意一句都能听发音；答对小问答即完成阅读。
   ========================================================= */
const PASSAGES = {
  'letters-ag': {
    title: 'My Letter Book', zhTitle: '我的字母书',
    sentences: [
      { en: 'A is for apple. An apple is red.', zh: 'A 代表 apple（苹果）。苹果是红色的。' },
      { en: 'B is for bag. I have a blue bag.', zh: 'B 代表 bag（书包）。我有一个蓝色的书包。' },
      { en: 'C is for cat. The cat is cute.', zh: 'C 代表 cat（猫）。这只猫很可爱。' },
      { en: 'D is for dog. The dog can run.', zh: 'D 代表 dog（狗）。这只狗会跑。' },
      { en: 'E, F, G! I can say A to G!', zh: 'E、F、G！我会从 A 说到 G 啦！' }
    ],
    question: {
      en: 'Which letter is for apple?', zh: '哪个字母代表苹果？', hint: 0,
      options: [
        { emoji: '🍎', label: 'A', zh: 'apple 苹果', correct: true },
        { emoji: '🎒', label: 'B', zh: 'bag 书包', correct: false },
        { emoji: '🐱', label: 'C', zh: 'cat 猫', correct: false }
      ],
      explain: 'A is for apple. 苹果是 apple，所以选 A。'
    }
  },
  'letters-hn': {
    title: 'My Letter Hat', zhTitle: '我的字母帽',
    sentences: [
      { en: 'Look at my letter book! H is for hat.', zh: '看我的字母书！H 代表 hat（帽子）。' },
      { en: 'I have a red hat. I like my hat.', zh: '我有一顶红帽子。我很喜欢我的帽子。' },
      { en: 'I is for ice cream. J is for juice.', zh: 'I 代表 ice cream（冰淇淋）。J 代表 juice（果汁）。' },
      { en: 'K is for kite. L is for lion.', zh: 'K 代表 kite（风筝）。L 代表 lion（狮子）。' },
      { en: 'M is for mom. N is for nose. H to N is fun!', zh: 'M 代表 mom（妈妈）。N 代表 nose（鼻子）。H 到 N 真好玩！' }
    ],
    question: {
      en: 'What is H for?', zh: 'H 代表什么？', hint: 0,
      options: [
        { emoji: '🎩', label: 'hat', zh: '帽子', correct: true },
        { emoji: '🧃', label: 'juice', zh: '果汁', correct: false },
        { emoji: '🪁', label: 'kite', zh: '风筝', correct: false }
      ],
      explain: 'H is for hat. 帽子是 hat，所以选 hat。'
    }
  },
  'letters-ot': {
    title: 'Letters in the Sky', zhTitle: '天空里的字母',
    sentences: [
      { en: 'Look up! I see O, P, Q, R, S, T.', zh: '抬头看！我看见 O、P、Q、R、S、T。' },
      { en: 'O is for orange. The orange is sweet.', zh: 'O 代表 orange（橙子）。橙子甜甜的。' },
      { en: 'P is for panda. The panda is black and white.', zh: 'P 代表 panda（熊猫）。熊猫是黑白相间的。' },
      { en: 'Q is for queen. R is for rabbit.', zh: 'Q 代表 queen（女王）。R 代表 rabbit（兔子）。' },
      { en: 'S is for sun. T is for tiger. I know O to T!', zh: 'S 代表 sun（太阳）。T 代表 tiger（老虎）。我认识 O 到 T 啦！' }
    ],
    question: {
      en: 'What is P for?', zh: 'P 代表什么？', hint: 2,
      options: [
        { emoji: '🍊', label: 'orange', zh: '橙子', correct: false },
        { emoji: '🐼', label: 'panda', zh: '熊猫', correct: true },
        { emoji: '☀️', label: 'sun', zh: '太阳', correct: false }
      ],
      explain: 'P is for panda. 熊猫是 panda，所以选 panda。'
    }
  },
  'letters-uz': {
    title: 'The Letter Game', zhTitle: '字母游戏',
    sentences: [
      { en: "Let's play a letter game!", zh: '我们来玩字母游戏吧！' },
      { en: 'U is for umbrella. V is for van.', zh: 'U 代表 umbrella（雨伞）。V 代表 van（小货车）。' },
      { en: 'W is for watermelon. I like watermelon!', zh: 'W 代表 watermelon（西瓜）。我喜欢吃西瓜！' },
      { en: 'X is for box. Y is for yellow. Z is for zoo.', zh: 'X 代表 box（盒子）。Y 代表 yellow（黄色）。Z 代表 zoo（动物园）。' },
      { en: 'U, V, W, X, Y, Z! I can say all 26 letters!', zh: 'U、V、W、X、Y、Z！我会说全部 26 个字母啦！' }
    ],
    question: {
      en: 'What is W for?', zh: 'W 代表什么？', hint: 2,
      options: [
        { emoji: '☂️', label: 'umbrella', zh: '雨伞', correct: false },
        { emoji: '🚐', label: 'van', zh: '小货车', correct: false },
        { emoji: '🍉', label: 'watermelon', zh: '西瓜', correct: true }
      ],
      explain: 'W is for watermelon. 西瓜是 watermelon，所以选 watermelon。'
    }
  },
  'phonics-a': {
    title: "The Cat's Bag", zhTitle: '小猫的书包',
    sentences: [
      { en: 'Look at the cat. The cat has a red hat.', zh: '看这只猫。小猫有一顶红帽子。' },
      { en: 'The cat has a big bag. A map is in the bag.', zh: '小猫有一个大书包。书包里有一张地图。' },
      { en: 'Look! A rat is on the map.', zh: '瞧！一只老鼠在地图上。' },
      { en: 'The cat has a cap and a fan.', zh: '小猫还有一顶便帽和一把扇子。' },
      { en: 'The bat and the rat run! Ha ha!', zh: '蝙蝠和老鼠跑起来啦！哈哈！' }
    ],
    question: {
      en: "What is in the cat's bag?", zh: '小猫的书包里有什么？', hint: 1,
      options: [
        { emoji: '🗺️', label: 'a map', zh: '一张地图', correct: true },
        { emoji: '🎩', label: 'a hat', zh: '一顶帽子', correct: false },
        { emoji: '🪭', label: 'a fan', zh: '一把扇子', correct: false }
      ],
      explain: 'A map is in the bag. 地图在书包里，所以选 a map。'
    }
  },
  'phonics-e': {
    title: 'Ten Eggs', zhTitle: '十个鸡蛋',
    sentences: [
      { en: 'Look at the red hen. She has ten eggs.', zh: '看这只红色的母鸡。它有十个鸡蛋。' },
      { en: 'The eggs are in a net. Ten eggs in the net!', zh: '鸡蛋在网里。网里有十个鸡蛋！' },
      { en: 'The hen has a pen and a red bed.', zh: '母鸡有一支钢笔和一张红色的小床。' },
      { en: 'Look at the jet! The jet is red.', zh: '看那架喷气式飞机！飞机是红色的。' },
      { en: 'The hen is on one leg. What a busy hen!', zh: '母鸡单腿站着。真是一只忙碌的母鸡！' }
    ],
    question: {
      en: 'How many eggs does the hen have?', zh: '母鸡有几个鸡蛋？', hint: 0,
      options: [
        { emoji: '🥚', label: 'ten  (10)', zh: '十个', correct: true },
        { emoji: '3️⃣', label: 'three  (3)', zh: '三个', correct: false },
        { emoji: '6️⃣', label: 'six  (6)', zh: '六个', correct: false }
      ],
      explain: 'She has ten eggs. 母鸡有十个鸡蛋，所以选 ten。'
    }
  },
  'phonics-i': {
    title: 'A Big Pig', zhTitle: '一只大小猪',
    sentences: [
      { en: 'Look! I am a kid. I have a big pig.', zh: '看！我是个小孩。我有一只大小猪。' },
      { en: 'The pig is pink. The pig has a pink lip.', zh: '小猪是粉色的。小猪有粉色的嘴唇。' },
      { en: 'I have six pins. The pins are in the bin.', zh: '我有六个图钉。图钉在垃圾桶里。' },
      { en: 'The kid and the pig dig, dig, dig.', zh: '小孩和小猪挖呀挖、挖呀挖。' },
      { en: 'The kid can fix the bin. The pig can help!', zh: '小孩会修垃圾桶。小猪也来帮忙！' }
    ],
    question: {
      en: 'How many pins does the kid have?', zh: '小孩有几个图钉？', hint: 2,
      options: [
        { emoji: '2️⃣', label: 'two  (2)', zh: '两个', correct: false },
        { emoji: '6️⃣', label: 'six  (6)', zh: '六个', correct: true },
        { emoji: '🔟', label: 'ten  (10)', zh: '十个', correct: false }
      ],
      explain: 'I have six pins. 小孩有六个图钉，所以选 six。'
    }
  },
  'phonics-o': {
    title: 'The Fox and the Dog', zhTitle: '狐狸和小狗',
    sentences: [
      { en: 'Look! A fox and a dog sit on a log.', zh: '看！一只狐狸和一只小狗坐在木头上。' },
      { en: 'The fox has a box. The dog has a mop.', zh: '狐狸有一个盒子。小狗有一把拖把。' },
      { en: 'It is hot. A pot is on the log.', zh: '天气很热。木头上有一口锅。' },
      { en: 'The fox hops in the box. Hop, hop, hop!', zh: '狐狸在盒子里跳。跳、跳、跳！' },
      { en: 'The dog mops the top of the log. What fun!', zh: '小狗拖着木头的上面。真好玩！' }
    ],
    question: {
      en: 'Who has a box?', zh: '谁有一个盒子？', hint: 1,
      options: [
        { emoji: '🦊', label: 'the fox', zh: '狐狸', correct: true },
        { emoji: '🐶', label: 'the dog', zh: '小狗', correct: false },
        { emoji: '🐱', label: 'the cat', zh: '小猫', correct: false }
      ],
      explain: 'The fox has a box. 盒子在狐狸那里，所以选 the fox。'
    }
  },
  'phonics-u': {
    title: 'Fun in the Sun', zhTitle: '太阳下的乐趣',
    sentences: [
      { en: 'Look at the sun. The sun is up!', zh: '看太阳。太阳升起来啦！' },
      { en: 'A big bus is on the road. A bug is on the bus.', zh: '一辆大公交车在路上。一只小虫在公交车上。' },
      { en: 'The bug has a cup. A nut is in the cup.', zh: '小虫有一个杯子。杯子里有一颗坚果。' },
      { en: 'Run, bug, run! Run in the sun!', zh: '跑呀，小虫，跑！在太阳下跑！' },
      { en: 'Give a big hug. What fun!', zh: '给一个大大的拥抱。真开心！' }
    ],
    question: {
      en: 'What is on the bus?', zh: '公交车上有什么？', hint: 1,
      options: [
        { emoji: '🐶', label: 'a dog', zh: '小狗', correct: false },
        { emoji: '🐛', label: 'a bug', zh: '小虫', correct: true },
        { emoji: '🥤', label: 'a cup', zh: '杯子', correct: false }
      ],
      explain: 'A bug is on the bus. 公交车上有一只小虫，所以选 a bug。'
    }
  },
  colors: {
    title: 'My Rainbow', zhTitle: '我的彩虹画',
    sentences: [
      { en: 'Look at my picture. I can draw a rainbow!', zh: '看我的画。我会画一道彩虹！' },
      { en: 'Red, orange, yellow, green, blue, purple and pink.', zh: '红色、橙色、黄色、绿色、蓝色、紫色和粉色。' },
      { en: 'I see a yellow sun and a blue sky.', zh: '我看见黄色的太阳和蓝色的天空。' },
      { en: 'The grass is green. The flower is pink.', zh: '小草是绿色的。花是粉色的。' },
      { en: 'Look at the little brown dog. I love my rainbow!', zh: '看那只棕色的小狗。我好喜欢我的彩虹画！' }
    ],
    question: {
      en: 'What color is the sun?', zh: '画里的太阳是什么颜色？', hint: 2,
      options: [
        { emoji: '🟡', label: 'yellow', zh: '黄色', correct: true },
        { emoji: '🔵', label: 'blue', zh: '蓝色', correct: false },
        { emoji: '🟢', label: 'green', zh: '绿色', correct: false }
      ],
      explain: 'I see a yellow sun. 太阳是黄色的，所以选 yellow。'
    }
  },
  animals: {
    title: 'At the Zoo', zhTitle: '逛动物园',
    sentences: [
      { en: 'Today I go to the zoo. I see many animals!', zh: '今天我去动物园。我看见好多动物！' },
      { en: 'Look! A panda and a monkey. The monkey is funny.', zh: '看！一只熊猫和一只猴子。猴子很滑稽。' },
      { en: 'I see an elephant. It is big!', zh: '我看见一头大象。它好大呀！' },
      { en: 'A bird is in the tree. A fish is in the water.', zh: '小鸟在树上。小鱼在水里。' },
      { en: 'A white rabbit hops by. I love the panda best!', zh: '一只白兔子跳过去。我最喜欢熊猫！' }
    ],
    question: {
      en: 'Which animal is big?', zh: '哪一种动物很大？', hint: 2,
      options: [
        { emoji: '🐦', label: 'bird', zh: '小鸟', correct: false },
        { emoji: '🐘', label: 'elephant', zh: '大象', correct: true },
        { emoji: '🐟', label: 'fish', zh: '小鱼', correct: false }
      ],
      explain: 'The elephant is big. 大象很大，所以选 elephant。'
    }
  },
  fruits: {
    title: 'Fruit on the Table', zhTitle: '桌上的水果',
    sentences: [
      { en: 'Look at the fruit on the table!', zh: '看桌上的水果！' },
      { en: 'I have an apple and a banana. The banana is yellow.', zh: '我有一个苹果和一根香蕉。香蕉是黄色的。' },
      { en: 'My sister likes strawberries. They are red and sweet.', zh: '我的姐姐喜欢草莓。草莓又红又甜。' },
      { en: 'My dad likes watermelon. It is big and green.', zh: '我的爸爸喜欢西瓜。西瓜又大又绿。' },
      { en: 'I like grapes and peaches. Fruit is good for us!', zh: '我喜欢葡萄和桃子。水果对身体好！' }
    ],
    question: {
      en: 'What does my sister like?', zh: '我的姐姐喜欢什么水果？', hint: 2,
      options: [
        { emoji: '🍓', label: 'strawberries', zh: '草莓', correct: true },
        { emoji: '🍉', label: 'watermelon', zh: '西瓜', correct: false },
        { emoji: '🍇', label: 'grapes', zh: '葡萄', correct: false }
      ],
      explain: 'My sister likes strawberries. 姐姐喜欢草莓，所以选 strawberries。'
    }
  },
  numbers: {
    title: 'Counting Stars', zhTitle: '数星星',
    sentences: [
      { en: 'It is night. Look at the sky!', zh: '天黑了。看天空！' },
      { en: 'I can see one, two, three stars.', zh: '我能看见一颗、两颗、三颗星星。' },
      { en: 'Now I see four, five, six stars.', zh: '现在我又看见四颗、五颗、六颗星星。' },
      { en: 'Seven, eight, nine... One more! Ten stars!', zh: '七、八、九……再来一颗！十颗星星！' },
      { en: 'Ten little stars say good night to me.', zh: '十颗小星星对我说晚安。' }
    ],
    question: {
      en: 'How many stars at last?', zh: '最后一共数到几颗星星？', hint: 3,
      options: [
        { emoji: '3️⃣', label: 'three  (3)', zh: '三颗', correct: false },
        { emoji: '🔟', label: 'ten  (10)', zh: '十颗', correct: true },
        { emoji: '7️⃣', label: 'seven  (7)', zh: '七颗', correct: false }
      ],
      explain: 'One more! Ten stars! 最后数到十颗星星，所以选 ten。'
    }
  },
  body: {
    title: 'This Is Me', zhTitle: '这就是我',
    sentences: [
      { en: 'Hello! This is my head.', zh: '你好！这是我的头。' },
      { en: 'I have two eyes and two ears.', zh: '我有两只眼睛和两只耳朵。' },
      { en: 'I have one nose and one mouth.', zh: '我有一个鼻子和一张嘴巴。' },
      { en: 'I have two hands. I can draw with my hands.', zh: '我有两只手。我能用双手画画。' },
      { en: 'I have two feet. I can run with my feet!', zh: '我有两只脚。我能用双脚奔跑！' }
    ],
    question: {
      en: 'Which one do I have only one of?', zh: '下面哪一个我只有一个？', hint: 2,
      options: [
        { emoji: '👀', label: 'eyes', zh: '眼睛', correct: false },
        { emoji: '👃', label: 'nose', zh: '鼻子', correct: true },
        { emoji: '👂', label: 'ears', zh: '耳朵', correct: false }
      ],
      explain: 'I have one nose. 鼻子只有一个，所以选 nose。'
    }
  },
  family: {
    title: 'My Family', zhTitle: '我的一家人',
    sentences: [
      { en: 'Look at my family photo!', zh: '看我家的照片！' },
      { en: 'This is my dad. He is tall. This is my mom.', zh: '这是我的爸爸。他很高。这是我的妈妈。' },
      { en: 'This is my grandpa and this is my grandma.', zh: '这是我的爷爷，这是我的奶奶。' },
      { en: 'I have a sister and a brother. We play together.', zh: '我有一个姐姐和一个哥哥。我们一起玩。' },
      { en: 'Look at the baby! The baby is small. I love my family!', zh: '看这个小宝宝！宝宝小小的。我爱我的家人！' }
    ],
    question: {
      en: 'Who is tall?', zh: '谁长得很高？', hint: 1,
      options: [
        { emoji: '👨', label: 'dad', zh: '爸爸', correct: true },
        { emoji: '👶', label: 'baby', zh: '宝宝', correct: false },
        { emoji: '👧', label: 'sister', zh: '姐姐', correct: false }
      ],
      explain: 'My dad is tall. 爸爸很高，所以选 dad。'
    }
  },
  school: {
    title: 'My School Bag', zhTitle: '我的书包',
    sentences: [
      { en: 'Look at my school bag! It is blue and big.', zh: '看我的书包！它又蓝又大。' },
      { en: 'I have a book, a pen and a pencil.', zh: '我有一本书、一支钢笔和一支铅笔。' },
      { en: 'This is my notebook. I can write in it.', zh: '这是我的笔记本。我可以在上面写字。' },
      { en: 'I have a ruler and crayons. I can draw with my crayons!', zh: '我有一把尺子和蜡笔。我能用蜡笔画画！' },
      { en: 'My chair is small. I sit on it and read my book.', zh: '我的椅子小小的。我坐在椅子上读书。' }
    ],
    question: {
      en: 'What can I draw with?', zh: '我可以用什么画画？', hint: 3,
      options: [
        { emoji: '📏', label: 'a ruler', zh: '尺子', correct: false },
        { emoji: '🖍️', label: 'crayons', zh: '蜡笔', correct: true },
        { emoji: '📖', label: 'a book', zh: '书', correct: false }
      ],
      explain: 'I can draw with my crayons. 用蜡笔画画，所以选 crayons。'
    }
  },
  food: {
    title: 'Yummy Lunch', zhTitle: '香喷喷的午餐',
    sentences: [
      { en: 'It is lunch time. I am ready to eat!', zh: '到午饭时间啦。我准备好吃饭了！' },
      { en: 'I would like some rice and noodles.', zh: '我想吃一些米饭和面条。' },
      { en: 'I have an egg and some bread, too.', zh: '我还吃一个鸡蛋和一些面包。' },
      { en: 'I would like some milk. Milk is white and good.', zh: '我想喝一些牛奶。牛奶白白的，好好喝。' },
      { en: 'After lunch, I have a small cake and some juice. Yummy!', zh: '午饭后，我吃一小块蛋糕、喝一点果汁。真好吃！' }
    ],
    question: {
      en: 'What do I have after lunch?', zh: '午饭后我吃了什么？', hint: 4,
      options: [
        { emoji: '🍰', label: 'a cake', zh: '蛋糕', correct: true },
        { emoji: '🥚', label: 'an egg', zh: '鸡蛋', correct: false },
        { emoji: '🍜', label: 'noodles', zh: '面条', correct: false }
      ],
      explain: 'I have a small cake after lunch. 午饭后吃了小蛋糕，所以选 a cake。'
    }
  }
};

/* 四线三格描红：26 个字母，每个字母需要描大写和小写两种 */
const WRITING_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const WRITING_GUIDE = { passRatio: 0.78, rewardStars: 1 };


/* =========================================================
   课程分层：字母启蒙 → 自然拼读 → 主题拓展
   三层是循序渐进的推荐路线，不锁内容，孩子随时可以自由挑选星球。
   ========================================================= */
const COURSE_LEVELS = [
  {
    id: 'letter', name: '字母启蒙层', en: 'Letter Foundations', icon: '🌱',
    color: '#4A9FF5', soft: '#EAF5FF', dark: '#1E6BB8',
    goal: '认识 26 个字母的大小写、字母名和字母音',
    desc: '先和 A–Z 做朋友，会听、会认、会描，稳稳迈出第一步。',
    unitIds: ['letters-ag', 'letters-hn', 'letters-ot', 'letters-uz']
  },
  {
    id: 'phonics', name: '自然拼读层', en: 'Phonics Start', icon: '🧩',
    color: '#35B87A', soft: '#E8FAF0', dark: '#137A4C',
    goal: '把声母和韵母拼起来，读出 40 个短元音 CVC 词',
    desc: '学会 c + at = cat，自己拼出人生第一批英语单词。',
    unitIds: ['phonics-a', 'phonics-e', 'phonics-i', 'phonics-o', 'phonics-u']
  },
  {
    id: 'theme', name: '主题拓展层', en: 'Theme Vocabulary', icon: '🚀',
    color: '#F08A3C', soft: '#FFF2E4', dark: '#A8520E',
    goal: '在颜色、动物、校园、美食等生活场景里认识 66 个常用词',
    desc: '把单词带回生活，读小语篇、演小对话，开心开口说。',
    unitIds: ['colors', 'animals', 'fruits', 'numbers', 'body', 'family', 'school', 'food']
  }
];

/* 错词本与间隔复习：答错后按天间隔再次出现，连续答对 3 次就毕业 */
const REVIEW_INTERVALS = [0, 1, 2, 4, 7, 15, 30];
const REVIEW_MAX = 8;
const REVIEW_GRADUATE = 3;


/* =========================================================
   四线三格笔顺示范：每个字母的大写 / 小写笔画顺序
   坐标为归一化位置：x 0–1 为字母宽度，y 0–1 为所在书写带高度
   每笔是一条折线（点越多越圆润），供「看笔顺」动画与描红识别共用。
   ========================================================= */
const WRITING_STROKES = {
  A: [
    [[0.50, 0.00], [0.06, 1.00]],
    [[0.50, 0.00], [0.94, 1.00]],
    [[0.22, 0.68], [0.78, 0.68]]
  ],
  B: [
    [[0.16, 0.00], [0.16, 1.00]],
    [[0.16, 0.00], [0.58, 0.00], [0.82, 0.12], [0.82, 0.32], [0.60, 0.48], [0.16, 0.48]],
    [[0.16, 0.48], [0.64, 0.48], [0.88, 0.62], [0.88, 0.84], [0.64, 1.00], [0.16, 1.00]]
  ],
  C: [
    [[0.88, 0.16], [0.66, 0.00], [0.36, 0.02], [0.14, 0.22], [0.10, 0.50], [0.14, 0.78], [0.36, 0.98], [0.66, 1.00], [0.88, 0.84]]
  ],
  D: [
    [[0.16, 0.00], [0.16, 1.00]],
    [[0.16, 0.00], [0.56, 0.00], [0.84, 0.16], [0.92, 0.50], [0.84, 0.84], [0.56, 1.00], [0.16, 1.00]]
  ],
  E: [
    [[0.18, 0.00], [0.18, 1.00]],
    [[0.18, 0.00], [0.86, 0.00]],
    [[0.18, 0.50], [0.72, 0.50]],
    [[0.18, 1.00], [0.86, 1.00]]
  ],
  F: [
    [[0.18, 0.00], [0.18, 1.00]],
    [[0.18, 0.00], [0.86, 0.00]],
    [[0.18, 0.50], [0.72, 0.50]]
  ],
  G: [
    [[0.88, 0.16], [0.66, 0.00], [0.36, 0.02], [0.14, 0.22], [0.10, 0.50], [0.14, 0.78], [0.36, 0.98], [0.66, 1.00], [0.88, 0.84], [0.88, 0.56], [0.56, 0.56]]
  ],
  H: [
    [[0.16, 0.00], [0.16, 1.00]],
    [[0.84, 0.00], [0.84, 1.00]],
    [[0.16, 0.50], [0.84, 0.50]]
  ],
  I: [
    [[0.24, 0.00], [0.76, 0.00]],
    [[0.50, 0.00], [0.50, 1.00]],
    [[0.24, 1.00], [0.76, 1.00]]
  ],
  J: [
    [[0.32, 0.00], [0.82, 0.00]],
    [[0.66, 0.00], [0.66, 0.76], [0.54, 0.96], [0.32, 1.00], [0.16, 0.86]]
  ],
  K: [
    [[0.16, 0.00], [0.16, 1.00]],
    [[0.86, 0.00], [0.18, 0.54]],
    [[0.40, 0.40], [0.88, 1.00]]
  ],
  L: [
    [[0.18, 0.00], [0.18, 1.00]],
    [[0.18, 1.00], [0.86, 1.00]]
  ],
  M: [
    [[0.10, 1.00], [0.10, 0.00]],
    [[0.10, 0.00], [0.50, 0.62]],
    [[0.50, 0.62], [0.90, 0.00]],
    [[0.90, 0.00], [0.90, 1.00]]
  ],
  N: [
    [[0.16, 1.00], [0.16, 0.00]],
    [[0.16, 0.00], [0.84, 1.00]],
    [[0.84, 1.00], [0.84, 0.00]]
  ],
  O: [
    [[0.50, 0.00], [0.80, 0.12], [0.92, 0.50], [0.80, 0.88], [0.50, 1.00], [0.20, 0.88], [0.08, 0.50], [0.20, 0.12], [0.50, 0.00]]
  ],
  P: [
    [[0.16, 1.00], [0.16, 0.00]],
    [[0.16, 0.00], [0.60, 0.00], [0.84, 0.14], [0.84, 0.34], [0.60, 0.50], [0.16, 0.50]]
  ],
  Q: [
    [[0.50, 0.00], [0.80, 0.12], [0.92, 0.50], [0.80, 0.88], [0.50, 1.00], [0.20, 0.88], [0.08, 0.50], [0.20, 0.12], [0.50, 0.00]],
    [[0.60, 0.72], [0.94, 1.04]]
  ],
  R: [
    [[0.16, 1.00], [0.16, 0.00]],
    [[0.16, 0.00], [0.60, 0.00], [0.84, 0.14], [0.84, 0.34], [0.60, 0.50], [0.16, 0.50]],
    [[0.50, 0.50], [0.88, 1.00]]
  ],
  S: [
    [[0.84, 0.14], [0.62, 0.00], [0.30, 0.04], [0.16, 0.22], [0.30, 0.42], [0.70, 0.56], [0.86, 0.76], [0.70, 0.96], [0.36, 1.00], [0.14, 0.86]]
  ],
  T: [
    [[0.08, 0.00], [0.92, 0.00]],
    [[0.50, 0.00], [0.50, 1.00]]
  ],
  U: [
    [[0.14, 0.00], [0.14, 0.72], [0.30, 0.96], [0.50, 1.00], [0.70, 0.96], [0.86, 0.72], [0.86, 0.00]]
  ],
  V: [
    [[0.08, 0.00], [0.50, 1.00], [0.92, 0.00]]
  ],
  W: [
    [[0.04, 0.00], [0.26, 1.00], [0.50, 0.36], [0.74, 1.00], [0.96, 0.00]]
  ],
  X: [
    [[0.12, 0.00], [0.88, 1.00]],
    [[0.88, 0.00], [0.12, 1.00]]
  ],
  Y: [
    [[0.10, 0.00], [0.50, 0.50]],
    [[0.90, 0.00], [0.50, 0.50]],
    [[0.50, 0.50], [0.50, 1.00]]
  ],
  Z: [
    [[0.12, 0.00], [0.88, 0.00]],
    [[0.88, 0.00], [0.12, 1.00]],
    [[0.12, 1.00], [0.88, 1.00]]
  ],
  a: [
    [[0.78, 0.18], [0.54, 0.02], [0.26, 0.10], [0.14, 0.44], [0.20, 0.82], [0.44, 1.00], [0.72, 0.92], [0.82, 0.62]],
    [[0.82, 0.02], [0.82, 1.00]]
  ],
  b: [
    [[0.20, 0.00], [0.20, 1.00]],
    [[0.20, 0.56], [0.36, 0.42], [0.62, 0.44], [0.80, 0.64], [0.80, 0.84], [0.62, 1.00], [0.36, 1.00], [0.20, 0.86]]
  ],
  c: [
    [[0.82, 0.18], [0.56, 0.00], [0.28, 0.08], [0.14, 0.44], [0.20, 0.82], [0.48, 1.00], [0.82, 0.84]]
  ],
  d: [
    [[0.78, 0.56], [0.62, 0.42], [0.36, 0.44], [0.18, 0.64], [0.18, 0.84], [0.36, 1.00], [0.62, 1.00], [0.78, 0.86]],
    [[0.78, 0.00], [0.78, 1.00]]
  ],
  e: [
    [[0.18, 0.52], [0.82, 0.52]],
    [[0.82, 0.52], [0.72, 0.16], [0.44, 0.00], [0.20, 0.20], [0.16, 0.56], [0.30, 0.90], [0.60, 1.00], [0.82, 0.82]]
  ],
  f: [
    [[0.66, 0.04], [0.48, 0.00], [0.34, 0.14], [0.34, 1.00]],
    [[0.16, 0.44], [0.74, 0.44]]
  ],
  g: [
    [[0.76, 0.18], [0.52, 0.06], [0.24, 0.14], [0.14, 0.40], [0.22, 0.60], [0.50, 0.66], [0.74, 0.54], [0.78, 0.30]],
    [[0.78, 0.12], [0.78, 0.78], [0.64, 0.98], [0.36, 1.00], [0.18, 0.88]]
  ],
  h: [
    [[0.18, 0.00], [0.18, 1.00]],
    [[0.18, 0.58], [0.36, 0.42], [0.60, 0.44], [0.78, 0.62], [0.78, 1.00]]
  ],
  i: [
    [[0.50, 0.36], [0.50, 1.00]],
    [[0.50, 0.08], [0.50, 0.13]]
  ],
  j: [
    [[0.56, 0.36], [0.56, 0.78], [0.46, 0.96], [0.28, 1.00], [0.14, 0.90]],
    [[0.56, 0.08], [0.56, 0.13]]
  ],
  k: [
    [[0.18, 0.00], [0.18, 1.00]],
    [[0.78, 0.42], [0.20, 0.74]],
    [[0.42, 0.62], [0.82, 1.00]]
  ],
  l: [
    [[0.44, 0.00], [0.44, 1.00]]
  ],
  m: [
    [[0.12, 0.30], [0.12, 1.00]],
    [[0.12, 0.42], [0.30, 0.28], [0.48, 0.44], [0.48, 1.00]],
    [[0.48, 0.42], [0.68, 0.28], [0.86, 0.44], [0.86, 1.00]]
  ],
  n: [
    [[0.16, 0.30], [0.16, 1.00]],
    [[0.16, 0.42], [0.38, 0.26], [0.62, 0.34], [0.78, 0.56], [0.78, 1.00]]
  ],
  o: [
    [[0.50, 0.00], [0.80, 0.14], [0.90, 0.50], [0.80, 0.86], [0.50, 1.00], [0.20, 0.86], [0.10, 0.50], [0.20, 0.14], [0.50, 0.00]]
  ],
  p: [
    [[0.20, 0.12], [0.20, 1.00]],
    [[0.20, 0.16], [0.40, 0.04], [0.66, 0.10], [0.82, 0.32], [0.82, 0.52], [0.66, 0.66], [0.40, 0.66], [0.20, 0.54]]
  ],
  q: [
    [[0.78, 0.16], [0.56, 0.04], [0.30, 0.10], [0.16, 0.32], [0.16, 0.52], [0.32, 0.66], [0.58, 0.66], [0.78, 0.54]],
    [[0.78, 0.12], [0.78, 1.00]]
  ],
  r: [
    [[0.22, 0.30], [0.22, 1.00]],
    [[0.22, 0.46], [0.40, 0.28], [0.66, 0.28], [0.82, 0.38]]
  ],
  s: [
    [[0.80, 0.14], [0.60, 0.00], [0.30, 0.04], [0.18, 0.22], [0.30, 0.42], [0.68, 0.56], [0.82, 0.76], [0.66, 0.96], [0.36, 1.00], [0.16, 0.86]]
  ],
  t: [
    [[0.46, 0.16], [0.46, 0.86], [0.58, 1.00], [0.74, 0.98]],
    [[0.20, 0.44], [0.76, 0.44]]
  ],
  u: [
    [[0.18, 0.30], [0.18, 0.78], [0.34, 0.98], [0.56, 1.00], [0.78, 0.84], [0.78, 0.30]],
    [[0.78, 0.30], [0.78, 1.00]]
  ],
  v: [
    [[0.14, 0.30], [0.50, 1.00], [0.86, 0.30]]
  ],
  w: [
    [[0.06, 0.30], [0.28, 1.00], [0.50, 0.50], [0.72, 1.00], [0.94, 0.30]]
  ],
  x: [
    [[0.16, 0.30], [0.84, 1.00]],
    [[0.84, 0.30], [0.16, 1.00]]
  ],
  y: [
    [[0.16, 0.30], [0.50, 0.64]],
    [[0.84, 0.30], [0.26, 0.95], [0.14, 1.00]]
  ],
  z: [
    [[0.18, 0.30], [0.82, 0.30]],
    [[0.82, 0.30], [0.18, 1.00]],
    [[0.18, 1.00], [0.82, 1.00]]
  ]
};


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
    blurb: '认识 A 到 G 的大小写、字母名和字母音', sticker: '🔤', stickerName: '字母启蒙徽章',
    dialogue: {
      title: '字母小问候', scene: '晨间问候', goal: '会用 What letter is it? 问字母',
      lines: [
        { who: 'bobo', en: 'Good morning! What letter is it?', zh: '早上好！这是什么字母？' },
        { who: 'kid', en: "It's A!", zh: '是 A！' },
        { who: 'bobo', en: 'A is for apple.', zh: 'A 代表苹果。' },
        { who: 'kid', en: 'I like apples!', zh: '我喜欢苹果！' },
        { who: 'bobo', en: "Let's sing A, B, C!", zh: '我们一起唱 A、B、C 吧！' }
      ]
    },
    words: [
      { id: 'letter-a', kind: 'letter', en: 'A', lower: 'a', zh: '字母 A', phonetic: '/eɪ/', sound: '/æ/', visual: 'letter', color: '#FF6B6B', emoji: '🍎', exampleEn: 'apple', exampleZh: '苹果', sentence: 'A is for apple.', sentenceZh: 'A 代表 apple（苹果）。' },
      { id: 'letter-b', kind: 'letter', en: 'B', lower: 'b', zh: '字母 B', phonetic: '/biː/', sound: '/b/', visual: 'letter', color: '#FF9F43', emoji: '⚽', exampleEn: 'ball', exampleZh: '球', sentence: 'B is for ball.', sentenceZh: 'B 代表 ball（球）。' },
      { id: 'letter-c', kind: 'letter', en: 'C', lower: 'c', zh: '字母 C', phonetic: '/siː/', sound: '/k/', visual: 'letter', color: '#E0A100', emoji: '🐱', exampleEn: 'cat', exampleZh: '猫', sentence: 'C is for cat.', sentenceZh: 'C 代表 cat（猫）。' },
      { id: 'letter-d', kind: 'letter', en: 'D', lower: 'd', zh: '字母 D', phonetic: '/diː/', sound: '/d/', visual: 'letter', color: '#27B574', emoji: '🐶', exampleEn: 'dog', exampleZh: '狗', sentence: 'D is for dog.', sentenceZh: 'D 代表 dog（狗）。' },
      { id: 'letter-e', kind: 'letter', en: 'E', lower: 'e', zh: '字母 E', phonetic: '/iː/', sound: '/e/', visual: 'letter', color: '#1FA9BC', emoji: '🥚', exampleEn: 'egg', exampleZh: '鸡蛋', sentence: 'E is for egg.', sentenceZh: 'E 代表 egg（鸡蛋）。' },
      { id: 'letter-f', kind: 'letter', en: 'F', lower: 'f', zh: '字母 F', phonetic: '/ef/', sound: '/f/', visual: 'letter', color: '#3B82F6', emoji: '🐟', exampleEn: 'fish', exampleZh: '鱼', sentence: 'F is for fish.', sentenceZh: 'F 代表 fish（鱼）。' },
      { id: 'letter-g', kind: 'letter', en: 'G', lower: 'g', zh: '字母 G', phonetic: '/dʒiː/', sound: '/ɡ/', visual: 'letter', color: '#7459F5', emoji: '🍇', exampleEn: 'grape', exampleZh: '葡萄', sentence: 'G is for grape.', sentenceZh: 'G 代表 grape（葡萄）。' }
    ]
  },
  {
    id: 'letters-hn', name: '字母星球 H–N', en: 'Letters H–N', icon: '📚', kind: 'letters',
    color: '#8E6BF5', dark: '#5335B8', soft: '#F1EDFF', border: '#DAD0FF',
    blurb: 'H 到 N，边听边认大小写和字母音', sticker: '📚', stickerName: '字母小书虫',
    dialogue: {
      title: '我的字母书', scene: '一起看字母书', goal: '会用 This is... 和 What letter? 介绍字母',
      lines: [
        { who: 'kid', en: 'Look! This is my letter book.', zh: '看！这是我的字母书。' },
        { who: 'bobo', en: 'What letter is it?', zh: '这是什么字母？' },
        { who: 'kid', en: "It's H! H is for hat.", zh: '是 H！H 代表帽子。' },
        { who: 'bobo', en: 'I like your hat!', zh: '我喜欢你的帽子！' },
        { who: 'kid', en: 'Thank you!', zh: '谢谢你！' }
      ]
    },
    words: [
      { id: 'letter-h', kind: 'letter', en: 'H', lower: 'h', zh: '字母 H', phonetic: '/eɪtʃ/', sound: '/h/', visual: 'letter', color: '#B155E8', emoji: '👒', exampleEn: 'hat', exampleZh: '帽子', sentence: 'H is for hat.', sentenceZh: 'H 代表 hat（帽子）。' },
      { id: 'letter-i', kind: 'letter', en: 'I', lower: 'i', zh: '字母 I', phonetic: '/aɪ/', sound: '/aɪ/', visual: 'letter', color: '#E555A8', emoji: '🍦', exampleEn: 'ice cream', exampleZh: '冰淇淋', sentence: 'I is for ice cream.', sentenceZh: 'I 代表 ice cream（冰淇淋）。' },
      { id: 'letter-j', kind: 'letter', en: 'J', lower: 'j', zh: '字母 J', phonetic: '/dʒeɪ/', sound: '/dʒ/', visual: 'letter', color: '#F0645A', emoji: '🧃', exampleEn: 'juice', exampleZh: '果汁', sentence: 'J is for juice.', sentenceZh: 'J 代表 juice（果汁）。' },
      { id: 'letter-k', kind: 'letter', en: 'K', lower: 'k', zh: '字母 K', phonetic: '/keɪ/', sound: '/k/', visual: 'letter', color: '#FF9F43', emoji: '🪁', exampleEn: 'kite', exampleZh: '风筝', sentence: 'K is for kite.', sentenceZh: 'K 代表 kite（风筝）。' },
      { id: 'letter-l', kind: 'letter', en: 'L', lower: 'l', zh: '字母 L', phonetic: '/el/', sound: '/l/', visual: 'letter', color: '#27B574', emoji: '🦁', exampleEn: 'lion', exampleZh: '狮子', sentence: 'L is for lion.', sentenceZh: 'L 代表 lion（狮子）。' },
      { id: 'letter-m', kind: 'letter', en: 'M', lower: 'm', zh: '字母 M', phonetic: '/em/', sound: '/m/', visual: 'letter', color: '#1FA9BC', emoji: '🌙', exampleEn: 'moon', exampleZh: '月亮', sentence: 'M is for moon.', sentenceZh: 'M 代表 moon（月亮）。' },
      { id: 'letter-n', kind: 'letter', en: 'N', lower: 'n', zh: '字母 N', phonetic: '/en/', sound: '/n/', visual: 'letter', color: '#3B82F6', emoji: '👃', exampleEn: 'nose', exampleZh: '鼻子', sentence: 'N is for nose.', sentenceZh: 'N 代表 nose（鼻子）。' }
    ]
  },
  {
    id: 'letters-ot', name: '字母星球 O–T', en: 'Letters O–T', icon: '🔠', kind: 'letters',
    color: '#F06292', dark: '#B32E5C', soft: '#FFF0F5', border: '#FFD0DF',
    blurb: 'O 到 T，跟着节奏读字母名和字母音', sticker: '🎵', stickerName: '字母歌唱家',
    dialogue: {
      title: '找字母', scene: '在公园找字母', goal: '会用 I see... 说出看到的字母',
      lines: [
        { who: 'bobo', en: 'Look at the sky! What letter is it?', zh: '看天空！这是什么字母？' },
        { who: 'kid', en: 'I see O!', zh: '我看见 O！' },
        { who: 'bobo', en: 'O is for orange.', zh: 'O 代表橙子。' },
        { who: 'kid', en: 'I see P for panda!', zh: '我看见 P，代表熊猫！' },
        { who: 'bobo', en: 'You know so many letters!', zh: '你认识好多字母呀！' }
      ]
    },
    words: [
      { id: 'letter-o', kind: 'letter', en: 'O', lower: 'o', zh: '字母 O', phonetic: '/oʊ/', sound: '/ɒ/', visual: 'letter', color: '#FF9138', emoji: '🍊', exampleEn: 'orange', exampleZh: '橙子', sentence: 'O is for orange.', sentenceZh: 'O 代表 orange（橙子）。' },
      { id: 'letter-p', kind: 'letter', en: 'P', lower: 'p', zh: '字母 P', phonetic: '/piː/', sound: '/p/', visual: 'letter', color: '#7459F5', emoji: '🐼', exampleEn: 'panda', exampleZh: '熊猫', sentence: 'P is for panda.', sentenceZh: 'P 代表 panda（熊猫）。' },
      { id: 'letter-q', kind: 'letter', en: 'Q', lower: 'q', zh: '字母 Q', phonetic: '/kjuː/', sound: '/kw/', visual: 'letter', color: '#B155E8', emoji: '👸', exampleEn: 'queen', exampleZh: '女王', sentence: 'Q is for queen.', sentenceZh: 'Q 代表 queen（女王）。' },
      { id: 'letter-r', kind: 'letter', en: 'R', lower: 'r', zh: '字母 R', phonetic: '/ɑːr/', sound: '/r/', visual: 'letter', color: '#E555A8', emoji: '🐰', exampleEn: 'rabbit', exampleZh: '兔子', sentence: 'R is for rabbit.', sentenceZh: 'R 代表 rabbit（兔子）。' },
      { id: 'letter-s', kind: 'letter', en: 'S', lower: 's', zh: '字母 S', phonetic: '/es/', sound: '/s/', visual: 'letter', color: '#E0A100', emoji: '☀️', exampleEn: 'sun', exampleZh: '太阳', sentence: 'S is for sun.', sentenceZh: 'S 代表 sun（太阳）。' },
      { id: 'letter-t', kind: 'letter', en: 'T', lower: 't', zh: '字母 T', phonetic: '/tiː/', sound: '/t/', visual: 'letter', color: '#F0645A', emoji: '🐯', exampleEn: 'tiger', exampleZh: '老虎', sentence: 'T is for tiger.', sentenceZh: 'T 代表 tiger（老虎）。' }
    ]
  },
  {
    id: 'letters-uz', name: '字母星球 U–Z', en: 'Letters U–Z', icon: '🔡', kind: 'letters',
    color: '#E8A317', dark: '#946000', soft: '#FFF7E0', border: '#FFE3A6',
    blurb: 'U 到 Z，集齐 26 个字母', sticker: '🏅', stickerName: '字母小冠军',
    dialogue: {
      title: '字母火车', scene: '字母火车出发啦', goal: '会用 I can say... 说字母',
      lines: [
        { who: 'bobo', en: "Let's play a letter game!", zh: '我们来玩字母游戏吧！' },
        { who: 'kid', en: 'U, V, W! I can say them!', zh: 'U、V、W！我会读！' },
        { who: 'bobo', en: 'Super! What is W for?', zh: '太棒了！W 代表什么？' },
        { who: 'kid', en: 'W is for watermelon!', zh: 'W 代表西瓜！' },
        { who: 'bobo', en: 'Yummy! U, V, W, X, Y, Z!', zh: '真好吃！U、V、W、X、Y、Z！' }
      ]
    },
    words: [
      { id: 'letter-u', kind: 'letter', en: 'U', lower: 'u', zh: '字母 U', phonetic: '/juː/', sound: '/ʌ/', visual: 'letter', color: '#27B574', emoji: '☂️', exampleEn: 'umbrella', exampleZh: '雨伞', sentence: 'U is for umbrella.', sentenceZh: 'U 代表 umbrella（雨伞）。' },
      { id: 'letter-v', kind: 'letter', en: 'V', lower: 'v', zh: '字母 V', phonetic: '/viː/', sound: '/v/', visual: 'letter', color: '#3B82F6', emoji: '🎻', exampleEn: 'violin', exampleZh: '小提琴', sentence: 'V is for violin.', sentenceZh: 'V 代表 violin（小提琴）。' },
      { id: 'letter-w', kind: 'letter', en: 'W', lower: 'w', zh: '字母 W', phonetic: '/ˈdʌbəljuː/', sound: '/w/', visual: 'letter', color: '#1FA9BC', emoji: '🍉', exampleEn: 'watermelon', exampleZh: '西瓜', sentence: 'W is for watermelon.', sentenceZh: 'W 代表 watermelon（西瓜）。' },
      { id: 'letter-x', kind: 'letter', en: 'X', lower: 'x', zh: '字母 X', phonetic: '/eks/', sound: '/ks/', visual: 'letter', color: '#7459F5', emoji: '📦', exampleEn: 'box', exampleZh: '盒子', sentence: 'X is for box.', sentenceZh: 'X 代表 box（盒子）。' },
      { id: 'letter-y', kind: 'letter', en: 'Y', lower: 'y', zh: '字母 Y', phonetic: '/waɪ/', sound: '/j/', visual: 'letter', color: '#E555A8', emoji: '🪀', exampleEn: 'yo-yo', exampleZh: '溜溜球', sentence: 'Y is for yo-yo.', sentenceZh: 'Y 代表 yo-yo（溜溜球）。' },
      { id: 'letter-z', kind: 'letter', en: 'Z', lower: 'z', zh: '字母 Z', phonetic: '/ziː/', sound: '/z/', visual: 'letter', color: '#A8684A', emoji: '🦓', exampleEn: 'zebra', exampleZh: '斑马', sentence: 'Z is for zebra.', sentenceZh: 'Z 代表 zebra（斑马）。' }
    ]
  },
  {
    id: 'phonics-a', name: '拼读星球 a', en: 'Short a', icon: '🐱', kind: 'phonics',
    color: '#2FB673', dark: '#137547', soft: '#E8FAF0', border: '#BCEBD1',
    blurb: '短元音 a：c-a-t → cat，试着拼一拼', sticker: '🐱', stickerName: '短元音 a 徽章',
    dialogue: {
      title: '小猫和小老鼠', scene: '在小院子里', goal: '会读短元音 a 的 CVC 拼读词',
      lines: [
        { who: 'bobo', en: 'Look at the cat!', zh: '看那只猫！' },
        { who: 'kid', en: 'The cat has a hat.', zh: '这只猫戴着一顶帽子。' },
        { who: 'bobo', en: 'Look at the rat!', zh: '看那只老鼠！' },
        { who: 'kid', en: 'The rat has a bag.', zh: '这只老鼠背着一个书包。' },
        { who: 'bobo', en: 'Ha ha! What fun!', zh: '哈哈！真有趣！' }
      ]
    },
    words: [
      { id: 'cat', kind: 'phonics', en: 'cat', zh: '猫', phonetic: '/kæt/', emoji: '🐱', onset: 'c', rime: 'at', phonemes: ['/k/', '/æ/', '/t/'], sentence: 'I see a cat.', sentenceZh: '我看见一只猫。' },
      { id: 'hat', kind: 'phonics', en: 'hat', zh: '帽子', phonetic: '/hæt/', emoji: '🎩', onset: 'h', rime: 'at', phonemes: ['/h/', '/æ/', '/t/'], sentence: 'I have a hat.', sentenceZh: '我有一顶帽子。' },
      { id: 'bat', kind: 'phonics', en: 'bat', zh: '蝙蝠', phonetic: '/bæt/', emoji: '🦇', onset: 'b', rime: 'at', phonemes: ['/b/', '/æ/', '/t/'], sentence: 'The bat can fly.', sentenceZh: '蝙蝠会飞。' },
      { id: 'rat', kind: 'phonics', en: 'rat', zh: '老鼠', phonetic: '/ræt/', emoji: '🐀', onset: 'r', rime: 'at', phonemes: ['/r/', '/æ/', '/t/'], sentence: 'The rat is small.', sentenceZh: '老鼠很小。' },
      { id: 'map', kind: 'phonics', en: 'map', zh: '地图', phonetic: '/mæp/', emoji: '🗺️', onset: 'm', rime: 'ap', phonemes: ['/m/', '/æ/', '/p/'], sentence: 'This is a map.', sentenceZh: '这是一张地图。' },
      { id: 'cap', kind: 'phonics', en: 'cap', zh: '便帽', phonetic: '/kæp/', emoji: '🧢', onset: 'c', rime: 'ap', phonemes: ['/k/', '/æ/', '/p/'], sentence: 'I like my cap.', sentenceZh: '我喜欢我的帽子。' },
      { id: 'bag', kind: 'phonics', en: 'bag', zh: '书包', phonetic: '/bæɡ/', emoji: '🎒', onset: 'b', rime: 'ag', phonemes: ['/b/', '/æ/', '/ɡ/'], sentence: 'This is my bag.', sentenceZh: '这是我的书包。' },
      { id: 'fan', kind: 'phonics', en: 'fan', zh: '扇子', phonetic: '/fæn/', emoji: '🪭', onset: 'f', rime: 'an', phonemes: ['/f/', '/æ/', '/n/'], sentence: 'I have a fan.', sentenceZh: '我有一把扇子。' }
    ]
  },
  {
    id: 'phonics-e', name: '拼读星球 e', en: 'Short e', icon: '🐔', kind: 'phonics',
    color: '#F08A3C', dark: '#A85412', soft: '#FFF4E8', border: '#FFD9B8',
    blurb: '短元音 e：h-e-n → hen，试着拼一拼', sticker: '🐔', stickerName: '短元音 e 徽章',
    dialogue: {
      title: '母鸡的蛋', scene: '在农场里', goal: '会读短元音 e 的 CVC 拼读词',
      lines: [
        { who: 'bobo', en: 'Look! Ten eggs!', zh: '看！十个蛋！' },
        { who: 'kid', en: 'Ten eggs in a net.', zh: '网里有十个蛋。' },
        { who: 'bobo', en: 'Look! A red hen!', zh: '看！一只红色的母鸡！' },
        { who: 'kid', en: 'The hen has ten eggs.', zh: '母鸡有十个蛋。' },
        { who: 'bobo', en: 'What a busy hen!', zh: '多忙的母鸡呀！' }
      ]
    },
    words: [
      { id: 'red', kind: 'phonics', en: 'red', zh: '红色', phonetic: '/red/', emoji: '🟥', onset: 'r', rime: 'ed', phonemes: ['/r/', '/e/', '/d/'], sentence: 'The apple is red.', sentenceZh: '苹果是红色的。' },
      { id: 'bed', kind: 'phonics', en: 'bed', zh: '床', phonetic: '/bed/', emoji: '🛏️', onset: 'b', rime: 'ed', phonemes: ['/b/', '/e/', '/d/'], sentence: 'I go to bed.', sentenceZh: '我去睡觉了。' },
      { id: 'pen', kind: 'phonics', en: 'pen', zh: '钢笔', phonetic: '/pen/', emoji: '🖊️', onset: 'p', rime: 'en', phonemes: ['/p/', '/e/', '/n/'], sentence: 'This is a pen.', sentenceZh: '这是一支钢笔。' },
      { id: 'hen', kind: 'phonics', en: 'hen', zh: '母鸡', phonetic: '/hen/', emoji: '🐔', onset: 'h', rime: 'en', phonemes: ['/h/', '/e/', '/n/'], sentence: 'I see a hen.', sentenceZh: '我看见一只母鸡。' },
      { id: 'ten', kind: 'phonics', en: 'ten', zh: '十', phonetic: '/ten/', emoji: '🔟', onset: 't', rime: 'en', phonemes: ['/t/', '/e/', '/n/'], sentence: 'I see ten eggs.', sentenceZh: '我看见十个鸡蛋。' },
      { id: 'net', kind: 'phonics', en: 'net', zh: '网', phonetic: '/net/', emoji: '🥅', onset: 'n', rime: 'et', phonemes: ['/n/', '/e/', '/t/'], sentence: 'The net is big.', sentenceZh: '这张网很大。' },
      { id: 'leg', kind: 'phonics', en: 'leg', zh: '腿', phonetic: '/leɡ/', emoji: '🦵', onset: 'l', rime: 'eg', phonemes: ['/l/', '/e/', '/ɡ/'], sentence: 'I have two legs.', sentenceZh: '我有两条腿。' },
      { id: 'jet', kind: 'phonics', en: 'jet', zh: '喷气式飞机', phonetic: '/dʒet/', emoji: '✈️', onset: 'j', rime: 'et', phonemes: ['/dʒ/', '/e/', '/t/'], sentence: 'The jet is fast.', sentenceZh: '喷气式飞机很快。' }
    ]
  },
  {
    id: 'phonics-i', name: '拼读星球 i', en: 'Short i', icon: '🐷', kind: 'phonics',
    color: '#E555A8', dark: '#A52A6E', soft: '#FDEEF6', border: '#F8C8E2',
    blurb: '短元音 i：p-i-g → pig，试着拼一拼', sticker: '🐷', stickerName: '短元音 i 徽章',
    dialogue: {
      title: '小孩和小猪', scene: '在草地上', goal: '会读短元音 i 的 CVC 拼读词',
      lines: [
        { who: 'bobo', en: 'Look! A kid and a pig.', zh: '看！一个小孩和一只小猪。' },
        { who: 'kid', en: 'The pig is big.', zh: '小猪真大！' },
        { who: 'bobo', en: 'The kid can dig.', zh: '小孩会挖土。' },
        { who: 'kid', en: 'The pig can dig too!', zh: '小猪也会挖土！' },
        { who: 'bobo', en: 'Hug the pig!', zh: '抱抱小猪！' }
      ]
    },
    words: [
      { id: 'pig', kind: 'phonics', en: 'pig', zh: '小猪', phonetic: '/pɪɡ/', emoji: '🐷', onset: 'p', rime: 'ig', phonemes: ['/p/', '/ɪ/', '/ɡ/'], sentence: 'The pig is pink.', sentenceZh: '小猪是粉色的。' },
      { id: 'six', kind: 'phonics', en: 'six', zh: '六', phonetic: '/sɪks/', emoji: '6️⃣', onset: 's', rime: 'ix', phonemes: ['/s/', '/ɪ/', '/ks/'], sentence: 'I see six pigs.', sentenceZh: '我看见六只小猪。' },
      { id: 'kid', kind: 'phonics', en: 'kid', zh: '小孩', phonetic: '/kɪd/', emoji: '🧒', onset: 'k', rime: 'id', phonemes: ['/k/', '/ɪ/', '/d/'], sentence: 'I am a kid.', sentenceZh: '我是一个小孩。' },
      { id: 'lip', kind: 'phonics', en: 'lip', zh: '嘴唇', phonetic: '/lɪp/', emoji: '👄', onset: 'l', rime: 'ip', phonemes: ['/l/', '/ɪ/', '/p/'], sentence: 'I have two lips.', sentenceZh: '我有两片嘴唇。' },
      { id: 'pin', kind: 'phonics', en: 'pin', zh: '图钉', phonetic: '/pɪn/', emoji: '📌', onset: 'p', rime: 'in', phonemes: ['/p/', '/ɪ/', '/n/'], sentence: 'This is a pin.', sentenceZh: '这是一枚图钉。' },
      { id: 'dig', kind: 'phonics', en: 'dig', zh: '挖', phonetic: '/dɪɡ/', emoji: '⛏️', onset: 'd', rime: 'ig', phonemes: ['/d/', '/ɪ/', '/ɡ/'], sentence: 'I can dig.', sentenceZh: '我会挖土。' },
      { id: 'bin', kind: 'phonics', en: 'bin', zh: '垃圾桶', phonetic: '/bɪn/', emoji: '🗑️', onset: 'b', rime: 'in', phonemes: ['/b/', '/ɪ/', '/n/'], sentence: 'This is a bin.', sentenceZh: '这是一个垃圾桶。' },
      { id: 'fix', kind: 'phonics', en: 'fix', zh: '修理', phonetic: '/fɪks/', emoji: '🔧', onset: 'f', rime: 'ix', phonemes: ['/f/', '/ɪ/', '/ks/'], sentence: 'I can fix it.', sentenceZh: '我会修理它。' }
    ]
  },
  {
    id: 'phonics-o', name: '拼读星球 o', en: 'Short o', icon: '🦊', kind: 'phonics',
    color: '#3B9EFF', dark: '#1C62B8', soft: '#EAF4FF', border: '#C4E0FF',
    blurb: '短元音 o：f-o-x → fox，试着拼一拼', sticker: '🦊', stickerName: '短元音 o 徽章',
    dialogue: {
      title: '狐狸和狗', scene: '在森林里', goal: '会读短元音 o 的 CVC 拼读词',
      lines: [
        { who: 'bobo', en: 'Look! A fox and a dog.', zh: '看！一只狐狸和一只狗。' },
        { who: 'kid', en: 'The fox has a box.', zh: '狐狸有一个盒子。' },
        { who: 'bobo', en: 'The dog has a mop.', zh: '小狗有一把拖把。' },
        { who: 'kid', en: 'The box is on the log.', zh: '盒子在木头上面。' },
        { who: 'bobo', en: 'Hop, hop, fox!', zh: '跳呀跳，小狐狸！' }
      ]
    },
    words: [
      { id: 'dog', kind: 'phonics', en: 'dog', zh: '狗', phonetic: '/dɒɡ/', emoji: '🐶', onset: 'd', rime: 'og', phonemes: ['/d/', '/ɒ/', '/ɡ/'], sentence: 'The dog can run.', sentenceZh: '小狗会跑。' },
      { id: 'box', kind: 'phonics', en: 'box', zh: '盒子', phonetic: '/bɒks/', emoji: '📦', onset: 'b', rime: 'ox', phonemes: ['/b/', '/ɒ/', '/ks/'], sentence: 'This is a box.', sentenceZh: '这是一个盒子。' },
      { id: 'fox', kind: 'phonics', en: 'fox', zh: '狐狸', phonetic: '/fɒks/', emoji: '🦊', onset: 'f', rime: 'ox', phonemes: ['/f/', '/ɒ/', '/ks/'], sentence: 'The fox is orange.', sentenceZh: '狐狸是橙色的。' },
      { id: 'hot', kind: 'phonics', en: 'hot', zh: '热的', phonetic: '/hɒt/', emoji: '🥵', onset: 'h', rime: 'ot', phonemes: ['/h/', '/ɒ/', '/t/'], sentence: 'It is hot.', sentenceZh: '天气很热。' },
      { id: 'pot', kind: 'phonics', en: 'pot', zh: '锅', phonetic: '/pɒt/', emoji: '🍲', onset: 'p', rime: 'ot', phonemes: ['/p/', '/ɒ/', '/t/'], sentence: 'The pot is red.', sentenceZh: '锅是红色的。' },
      { id: 'top', kind: 'phonics', en: 'top', zh: '顶部', phonetic: '/tɒp/', emoji: '🔝', onset: 't', rime: 'op', phonemes: ['/t/', '/ɒ/', '/p/'], sentence: 'I see the top.', sentenceZh: '我看见顶部。' },
      { id: 'mop', kind: 'phonics', en: 'mop', zh: '拖把', phonetic: '/mɒp/', emoji: '🧹', onset: 'm', rime: 'op', phonemes: ['/m/', '/ɒ/', '/p/'], sentence: 'This is a mop.', sentenceZh: '这是一把拖把。' },
      { id: 'log', kind: 'phonics', en: 'log', zh: '木头', phonetic: '/lɒɡ/', emoji: '🪵', onset: 'l', rime: 'og', phonemes: ['/l/', '/ɒ/', '/ɡ/'], sentence: 'I see a log.', sentenceZh: '我看见一段木头。' }
    ]
  },
  {
    id: 'phonics-u', name: '拼读星球 u', en: 'Short u', icon: '🚌', kind: 'phonics',
    color: '#7459F5', dark: '#4A34B8', soft: '#F1EDFF', border: '#D9D0FF',
    blurb: '短元音 u：b-u-s → bus，试着拼一拼', sticker: '🚌', stickerName: '短元音 u 徽章',
    dialogue: {
      title: '太阳出来啦', scene: '在车站', goal: '会读短元音 u 的 CVC 拼读词',
      lines: [
        { who: 'bobo', en: 'Look at the sun!', zh: '看太阳！' },
        { who: 'kid', en: 'I see the sun!', zh: '我看见太阳啦！' },
        { who: 'bobo', en: 'Look at the bus!', zh: '看那辆公交车！' },
        { who: 'kid', en: 'A bug is on the bus!', zh: '一只小虫在公交车上！' },
        { who: 'bobo', en: 'What fun! Run, bug, run!', zh: '真有趣！小虫快跑！' }
      ]
    },
    words: [
      { id: 'sun', kind: 'phonics', en: 'sun', zh: '太阳', phonetic: '/sʌn/', emoji: '☀️', onset: 's', rime: 'un', phonemes: ['/s/', '/ʌ/', '/n/'], sentence: 'I see the sun.', sentenceZh: '我看见太阳。' },
      { id: 'bus', kind: 'phonics', en: 'bus', zh: '公交车', phonetic: '/bʌs/', emoji: '🚌', onset: 'b', rime: 'us', phonemes: ['/b/', '/ʌ/', '/s/'], sentence: 'This is a bus.', sentenceZh: '这是一辆公交车。' },
      { id: 'cup', kind: 'phonics', en: 'cup', zh: '杯子', phonetic: '/kʌp/', emoji: '🥤', onset: 'c', rime: 'up', phonemes: ['/k/', '/ʌ/', '/p/'], sentence: 'I have a cup.', sentenceZh: '我有一个杯子。' },
      { id: 'bug', kind: 'phonics', en: 'bug', zh: '小虫', phonetic: '/bʌɡ/', emoji: '🐞', onset: 'b', rime: 'ug', phonemes: ['/b/', '/ʌ/', '/ɡ/'], sentence: 'I see a bug.', sentenceZh: '我看见一只小虫。' },
      { id: 'nut', kind: 'phonics', en: 'nut', zh: '坚果', phonetic: '/nʌt/', emoji: '🥜', onset: 'n', rime: 'ut', phonemes: ['/n/', '/ʌ/', '/t/'], sentence: 'The nut is small.', sentenceZh: '坚果很小。' },
      { id: 'hug', kind: 'phonics', en: 'hug', zh: '拥抱', phonetic: '/hʌɡ/', emoji: '🤗', onset: 'h', rime: 'ug', phonemes: ['/h/', '/ʌ/', '/ɡ/'], sentence: 'I can hug.', sentenceZh: '我会拥抱。' },
      { id: 'run', kind: 'phonics', en: 'run', zh: '跑', phonetic: '/rʌn/', emoji: '🏃', onset: 'r', rime: 'un', phonemes: ['/r/', '/ʌ/', '/n/'], sentence: 'I can run.', sentenceZh: '我会跑。' },
      { id: 'fun', kind: 'phonics', en: 'fun', zh: '乐趣', phonetic: '/fʌn/', emoji: '🎉', onset: 'f', rime: 'un', phonemes: ['/f/', '/ʌ/', '/n/'], sentence: 'It is fun!', sentenceZh: '真有趣！' }
    ]
  },
  {
    id: 'colors', name: '颜色星球', en: 'Colors', icon: '🎨',
    color: '#FF7B6B', dark: '#C94836', soft: '#FFF0EC', border: '#FFD3CA',
    blurb: '红橙黄绿，说出彩虹的颜色', sticker: '🌈', stickerName: '彩虹徽章',
    dialogue: {
      title: '彩虹的颜色', scene: '在花园里', goal: '会问颜色，也会说颜色',
      lines: [
        { who: 'bobo', en: 'Look! What color is it?', zh: '看！它是什么颜色？' },
        { who: 'kid', en: "It's red!", zh: '它是红色的！' },
        { who: 'bobo', en: 'What color is the sky?', zh: '天空是什么颜色？' },
        { who: 'kid', en: "It's blue. I like blue!", zh: '它是蓝色的。我喜欢蓝色！' },
        { who: 'bobo', en: "Let's draw a rainbow!", zh: '我们来画一道彩虹吧！' }
      ]
    },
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
    dialogue: {
      title: '动物园里', scene: '在动物园', goal: "会用 What's this? 问动物",
      lines: [
        { who: 'kid', en: "Look! What's this?", zh: '看！这是什么？' },
        { who: 'bobo', en: "It's a panda!", zh: '它是一只熊猫！' },
        { who: 'kid', en: "I like pandas. What's that?", zh: '我喜欢熊猫。那是什么？' },
        { who: 'bobo', en: "It's an elephant! It's big.", zh: '它是一头大象！它很大。' },
        { who: 'kid', en: 'Wow! I love animals!', zh: '哇！我喜欢动物！' }
      ]
    },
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
    dialogue: {
      title: '买水果', scene: '在水果店', goal: "会问喜好，也会说 I'd like...",
      lines: [
        { who: 'bobo', en: 'What would you like?', zh: '你想要什么？' },
        { who: 'kid', en: "I'd like an apple, please.", zh: '我想要一个苹果。' },
        { who: 'bobo', en: 'Here you are.', zh: '给你。' },
        { who: 'kid', en: 'Thank you! Do you like apples?', zh: '谢谢你！你喜欢苹果吗？' },
        { who: 'bobo', en: 'Yes, I do. Apples are sweet!', zh: '是的，我喜欢。苹果很甜！' }
      ]
    },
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
    dialogue: {
      title: '数星星', scene: '在夜晚的草地上', goal: '会问数量，会用 I see... 数数',
      lines: [
        { who: 'bobo', en: 'Look at the stars! How many?', zh: '看星星！有多少颗？' },
        { who: 'kid', en: 'One, two, three! I see three stars.', zh: '一、二、三！我看见三颗星星。' },
        { who: 'bobo', en: 'Look! More stars! How many now?', zh: '看！更多星星！现在有几颗？' },
        { who: 'kid', en: 'Five! I see five stars.', zh: '五颗！我看见五颗星星。' },
        { who: 'bobo', en: 'You can count so well!', zh: '你数得真好！' }
      ]
    },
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
    dialogue: {
      title: '动动身体', scene: '一起做早操', goal: '会用 This is my... 和 I have... 说身体',
      lines: [
        { who: 'bobo', en: "Let's play! Touch your nose.", zh: '我们来玩吧！摸摸你的鼻子。' },
        { who: 'kid', en: 'This is my nose!', zh: '这是我的鼻子！' },
        { who: 'bobo', en: 'Touch your ears!', zh: '摸摸你的耳朵！' },
        { who: 'kid', en: 'I have two ears!', zh: '我有两只耳朵！' },
        { who: 'bobo', en: 'Now touch your head. Ha ha!', zh: '现在摸摸你的头。哈哈！' }
      ]
    },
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
    dialogue: {
      title: '我的家人', scene: '看家庭相册', goal: "会用 Who's this? 和 This is my... 介绍家人",
      lines: [
        { who: 'kid', en: 'Look! This is my family.', zh: '看！这是我的家人。' },
        { who: 'bobo', en: "Who's this?", zh: '这是谁？' },
        { who: 'kid', en: 'This is my mom. This is my dad.', zh: '这是我的妈妈。这是我的爸爸。' },
        { who: 'bobo', en: "Who's that?", zh: '那是谁？' },
        { who: 'kid', en: "That's my grandma. I love my family!", zh: '那是我的奶奶。我爱我的家人！' }
      ]
    },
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
    dialogue: {
      title: '整理书包', scene: '上学前', goal: "会用 What's this? 和 Is this your...? 问文具",
      lines: [
        { who: 'bobo', en: "What's this?", zh: '这是什么？' },
        { who: 'kid', en: "It's my book.", zh: '这是我的书。' },
        { who: 'bobo', en: 'Is this your pen?', zh: '这是你的钢笔吗？' },
        { who: 'kid', en: 'Yes, it is. And this is my pencil.', zh: '是的。这是我的铅笔。' },
        { who: 'bobo', en: "Great! Let's go to school!", zh: '太棒了！我们去上学吧！' }
      ]
    },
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
    dialogue: {
      title: '点餐', scene: '在小餐厅', goal: "会用 What would you like? 和 I'd like... 点餐",
      lines: [
        { who: 'bobo', en: 'Welcome! What would you like?', zh: '欢迎！你想要什么？' },
        { who: 'kid', en: "I'd like some noodles, please.", zh: '我想要一些面条。' },
        { who: 'bobo', en: 'And something to drink?', zh: '要喝点什么吗？' },
        { who: 'kid', en: "I'd like some milk, please.", zh: '我想要一些牛奶。' },
        { who: 'bobo', en: 'Here you are. Enjoy!', zh: '给你。慢慢享用！' }
      ]
    },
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
  { id: 'phonics', emoji: '🧩', name: '拼读小达人', desc: '点亮全部 5 颗拼读星球', color: '#2FB673', soft: '#E8FAF0', dark: '#137547' },
  { id: 'dialogues', emoji: '🗣️', name: '对话小明星', desc: '完成 5 个单元的小对话', color: '#3B9EFF', soft: '#EAF4FF', dark: '#1C62B8' },
  { id: 'reading', emoji: '📖', name: '阅读小书虫', desc: '读完 5 篇星球小语篇', color: '#2BB8A8', soft: '#E7FAF7', dark: '#11776A' },
  { id: 'writing', emoji: '✍️', name: '书写小明星', desc: '完成 26 个字母的大小写描红', color: '#8A63E8', soft: '#F1EBFF', dark: '#5A36B8' },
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
  { title: '拼一拼，更好记', body: '遇到拼读词，和孩子一起拆成字母块：c + at = cat，再慢慢读出来。' },
  { title: '小对话演起来', body: '点开每颗星球的小对话，家长演啵啵、孩子演自己，开口说起来更自然。' },
  { title: '读一篇小故事', body: '「读写乐园」里每颗星球都有一篇小语篇，先一句一句听，再试着答对小问答。' },
  { title: '手指也能写字', body: '在四线三格里用手指沿着浅粉色的字母慢慢描，描满就有小星星，写歪也没关系。' },
  { title: '一步一步往上走', body: '先认字母，再拼短词，然后读主题小语篇；也可以跳着玩，喜欢哪颗星球就先去哪颗。' },
  { title: '错词是好朋友', body: '听错、配错的词会悄悄进「错词本」，隔一两天再遇见它，连续答对三次就毕业啦。' },
  { title: '先看笔顺再动笔', body: '描红时点「看笔顺」，跟着小铅笔一笔一笔写完，再自己用手指描一描，记得更牢。' },
  { title: '听完留一秒跟读', body: '「跟读小剧场」每句读完会停一小会儿，让孩子照着大声说一遍，不用赶时间。' },
  { title: '夸努力，不夸聪明', body: '“你刚才读了三遍，真坚持！”会让孩子更愿意继续尝试。' }
];

const ENCOURAGEMENTS = ['太棒了！', '真厉害！', '你真棒！', '好耳朵！', '答对啦！'];

/* =========================================================
   v8：拼读听辨、最小对立对、形近字母、口型要领与韵律歌
   ========================================================= */
/* 最小对立对：只差一个音，听一听辨一辨 */
const MINIMAL_PAIRS = [
  { a: { en: 'ship', zh: '轮船', emoji: '🚢' }, b: { en: 'sheep', zh: '绵羊', emoji: '🐑' }, focus: '长短元音 /ɪ/ 和 /iː/，一个短促、一个拉长' },
  { a: { en: 'pan', zh: '平底锅', emoji: '🍳' }, b: { en: 'pen', zh: '钢笔', emoji: '🖊️' }, focus: '/æ/ 嘴巴张大，/e/ 嘴巴半开' },
  { a: { en: 'map', zh: '地图', emoji: '🗺️' }, b: { en: 'mop', zh: '拖把', emoji: '🧹' }, focus: '/æ/ 和 /ɒ/，一个扁扁的、一个圆圆的' },
  { a: { en: 'big', zh: '大的', emoji: '🐘' }, b: { en: 'bag', zh: '书包', emoji: '🎒' }, focus: '/ɪ/ 短促，/æ/ 嘴巴张得更大' },
  { a: { en: 'hot', zh: '热的', emoji: '🥵' }, b: { en: 'hat', zh: '帽子', emoji: '🎩' }, focus: '/ɒ/ 圆嘴巴，/æ/ 扁嘴巴' },
  { a: { en: 'cup', zh: '杯子', emoji: '🥤' }, b: { en: 'cap', zh: '便帽', emoji: '🧢' }, focus: '/ʌ/ 放松短音，/æ/ 张嘴扁音' },
  { a: { en: 'pin', zh: '图钉', emoji: '📌' }, b: { en: 'pen', zh: '钢笔', emoji: '🖊️' }, focus: '/ɪ/ 和 /e/，听听嘴巴开合的大小' },
  { a: { en: 'bag', zh: '书包', emoji: '🎒' }, b: { en: 'bug', zh: '小虫', emoji: '🐞' }, focus: '/æ/ 和 /ʌ/，舌头放松一点就是 /ʌ/' }
];

/* 形近字母侦探 */
const LOOKALIKE_SETS = [
  { id: 'bdpq', letters: ['b', 'd', 'p', 'q'], title: 'b d p q 四兄弟', tip: 'b 的肚子在右边，d 的肚子在左边；p 的尾巴在下面，q 的尾巴在右边。' },
  { id: 'mn', letters: ['m', 'n'], title: 'm n 两座小桥', tip: 'm 有两个小拱门，n 只有一个小拱门；摸着小肚子读 /m/，摸着鼻子读 /n/。' }
];

/* 26 个字母音的口型小图分类与发音要领 */
const MOUTH_TIPS = {
  A: { shape: 'wide', text: '嘴巴张大，嘴角向两边，像咬一大口苹果。', tip: '字母音 /æ/：apple, apple, /æ/ /æ/ /æ/。' },
  B: { shape: 'lips', text: '双唇轻轻闭一下再放开，像吹小泡泡。', tip: '字母音 /b/：bag, bag, /b/ /b/ /b/。' },
  C: { shape: 'teeth', text: '嘴巴微微张开，舌头后部抬起，轻轻送气。', tip: '字母音 /k/：cat, cat, /k/ /k/ /k/。' },
  D: { shape: 'tongue', text: '舌尖顶一下上面的牙龈，再轻轻弹开。', tip: '字母音 /d/：dog, dog, /d/ /d/ /d/。' },
  E: { shape: 'smile', text: '嘴巴半开，嘴角向两边，像微笑一样。', tip: '字母音 /e/：egg, egg, /e/ /e/ /e/。' },
  F: { shape: 'teeth', text: '上牙轻轻碰一下下嘴唇，往外吹气。', tip: '字母音 /f/：fish, fish, /f/ /f/ /f/。' },
  G: { shape: 'teeth', text: '舌根抬起再放开，声音从喉咙里轻轻出来。', tip: '字母音 /ɡ/：goat, goat, /ɡ/ /ɡ/ /ɡ/。' },
  H: { shape: 'open', text: '嘴巴自然打开，像给小手哈气一样。', tip: '字母音 /h/：hat, hat, /h/ /h/ /h/。' },
  I: { shape: 'small', text: '嘴巴微微张开，笑一笑，声音短短的。', tip: '字母音 /ɪ/：ink, ink, /ɪ/ /ɪ/ /ɪ/。' },
  J: { shape: 'round', text: '双唇微微噘圆，舌头顶一下上牙龈。', tip: '字母音 /dʒ/：juice, juice, /dʒ/ /dʒ/ /dʒ/。' },
  K: { shape: 'teeth', text: '嘴巴微张，舌根抬起，轻轻送气。', tip: '字母音 /k/：kite, kite, /k/ /k/ /k/。' },
  L: { shape: 'tongue', text: '舌尖顶住上牙龈，声音从舌头两边溜出来。', tip: '字母音 /l/：lion, lion, /l/ /l/ /l/。' },
  M: { shape: 'lips', text: '双唇闭紧，声音从鼻子里哼哼出来。', tip: '字母音 /m/：mom, mom, /m/ /m/ /m/。' },
  N: { shape: 'tongue', text: '舌尖顶住上牙龈，声音从鼻子出来。', tip: '字母音 /n/：nose, nose, /n/ /n/ /n/。' },
  O: { shape: 'round', text: '嘴巴张成圆圆的小圈，像吹蜡烛前“哦”一声。', tip: '字母音 /ɒ/：orange, orange, /ɒ/ /ɒ/ /ɒ/。' },
  P: { shape: 'lips', text: '双唇闭一下再放开，送出一小口气。', tip: '字母音 /p/：panda, panda, /p/ /p/ /p/。' },
  Q: { shape: 'round', text: '嘴巴圆圆地噘起来，再轻轻收一下。', tip: '字母音 /kw/：queen, queen, /kw/ /kw/ /kw/。' },
  R: { shape: 'round', text: '嘴唇微圆，舌头稍微卷起来。', tip: '字母音 /r/：rabbit, rabbit, /r/ /r/ /r/。' },
  S: { shape: 'teeth', text: '上下牙轻轻靠近，像小蛇一样“嘶——”地吹气。', tip: '字母音 /s/：sun, sun, /s/ /s/ /s/。' },
  T: { shape: 'tongue', text: '舌尖顶住上牙龈，再轻轻弹开送气。', tip: '字母音 /t/：tiger, tiger, /t/ /t/ /t/。' },
  U: { shape: 'open', text: '嘴巴放松半开，短促地“啊”一声。', tip: '字母音 /ʌ/：umbrella, umbrella, /ʌ/ /ʌ/ /ʌ/。' },
  V: { shape: 'teeth', text: '上牙轻轻碰下嘴唇，让嘴唇微微震动。', tip: '字母音 /v/：van, van, /v/ /v/ /v/。' },
  W: { shape: 'round', text: '嘴唇收成小圆，像吹蜡烛一样。', tip: '字母音 /w/：watermelon, watermelon, /w/ /w/ /w/。' },
  X: { shape: 'teeth', text: '先轻轻“磕”一下，再“嘶”地送气，两个音连起来。', tip: '字母音 /ks/：box, box, /ks/ /ks/ /ks/。' },
  Y: { shape: 'smile', text: '嘴角向两边拉开，声音轻轻滑出来。', tip: '字母音 /j/：yellow, yellow, /j/ /j/ /j/。' },
  Z: { shape: 'teeth', text: '上下牙靠近，像小蜜蜂一样“嗡嗡”地震动。', tip: '字母音 /z/：zoo, zoo, /z/ /z/ /z/。' }
};

/* 可选的字母 / 词族韵律歌，点一句听一句 */
const CHANTS = [
  {
    id: 'alphabet',
    title: '字母韵律歌',
    subtitle: 'A–Z 字母名和字母音，拍着小手念一念',
    lines: [
      { en: 'A, B, C, D, E, F, G! Sing the letters, sing with me!', zh: 'A 到 G，一起唱字母歌！' },
      { en: 'A is apple, B is bag, C is cat, D is dog!', zh: 'A 是苹果，B 是书包，C 是猫，D 是狗！' },
      { en: 'H, I, J, K, L, M, N! Letter sounds are lots of fun!', zh: 'H 到 N，字母音真好玩！' },
      { en: 'H is hat, I is ice cream, J is juice, K is kite!', zh: 'H 是帽子，I 是冰淇淋，J 是果汁，K 是风筝！' },
      { en: 'O, P, Q, R, S, T! Clap your hands and count with me!', zh: 'O 到 T，拍拍手数一数！' },
      { en: 'O is orange, P is panda, Q is queen, R is rabbit!', zh: 'O 是橙子，P 是熊猫，Q 是女王，R 是兔子！' },
      { en: 'U, V, W, X, Y, Z! The alphabet is in my head!', zh: 'U 到 Z，字母都在我的小脑袋里！' },
      { en: 'U umbrella, V van, W watermelon, X box, Y yellow, Z zoo!', zh: 'U 雨伞，V 小货车，W 西瓜，X 盒子，Y 黄色，Z 动物园！' }
    ]
  },
  {
    id: 'families',
    title: '词族韵律歌',
    subtitle: '相同韵脚的好朋友，读起来朗朗上口',
    lines: [
      { en: '-at, -at, cat, hat, bat, rat!', zh: '-at 家族：cat、hat、bat、rat！' },
      { en: '-ap, -ap, map and cap!', zh: '-ap 家族：map 和 cap！' },
      { en: '-en, -en, pen, hen, ten!', zh: '-en 家族：pen、hen、ten！' },
      { en: '-ig, -ig, pig and dig!', zh: '-ig 家族：pig 和 dig！' },
      { en: '-og, -og, dog and log!', zh: '-og 家族：dog 和 log！' },
      { en: '-un, -un, sun, run, fun!', zh: '-un 家族：sun、run、fun！' },
      { en: 'Listen, clap, and rhyme with me!', zh: '听一听，拍一拍，和我一起押韵吧！' }
    ]
  }
];

/* 低龄版语篇：每一句配一张大大的图（emoji 画面） */
const PASSAGE_YOUNG_EMOJI = {
  'letters-ag': ['🍎', '🎒', '🐱', '🐶', '🔤'],
  'letters-hn': ['📚🎩', '🎩', '🍦🧃', '🪁🦁', '👩👃'],
  'letters-ot': ['🔠', '🍊', '🐼', '👸🐰', '☀️🐯'],
  'letters-uz': ['🎲', '☂️🚐', '🍉', '📦🟡🦓', '🔤'],
  'phonics-a': ['🐱🎩', '🐱🎒🗺️', '🗺️🐀', '🐱🧢🪭', '🦇🐀'],
  'phonics-e': ['🐔🥚', '🥚🥅', '🐔🖊️🛏️', '✈️', '🐔'],
  'phonics-i': ['🧒🐷', '🐷💗', '📌🗑️', '🧒🐷⛏️', '🧒🐷🗑️'],
  'phonics-o': ['🦊🐶🪵', '🦊📦🐶🧹', '🥵🍲🪵', '🦊📦', '🐶🧹🪵'],
  'phonics-u': ['☀️', '🚌🐞', '🐞🥤🥜', '🐞🏃☀️', '🤗'],
  colors: ['🖼️🌈', '🌈', '☀️🌤️', '🌿🌸', '🐶🌈'],
  animals: ['🦁', '🐼🐵', '🐘', '🐦🌳🐟💧', '🐰🐼'],
  fruits: ['🍽️🍎🍌', '🍎🍌', '👧🍓', '👨🍉', '🍇🍑'],
  numbers: ['🌃', '⭐⭐⭐', '⭐⭐⭐⭐⭐⭐', '7️⃣8️⃣9️⃣🔟', '⭐🌙'],
  body: ['👦', '👀👂', '👃👄', '✋✋', '🦶🦶'],
  family: ['🖼️👨‍👩‍👧‍👦', '👨👩', '👴👵', '👧👦', '👶👨‍👩‍👧‍👦'],
  school: ['🎒', '📖🖊️✏️', '📓', '📏🖍️', '🪑📖'],
  food: ['🍽️', '🍚🍜', '🥚🍞', '🥛', '🍰🧃']
};

/* 每单元「我可以…」can-do 自评 */
const CAN_DO_OPTIONS = [
  { value: 'great', emoji: '😀', label: '我会啦', feedback: '😀 我会啦！真棒，下次读给爸爸妈妈听一听吧。' },
  { value: 'good', emoji: '🙂', label: '快会了', feedback: '🙂 快会啦！再听一遍、再读一遍，就更熟练啦。' },
  { value: 'try', emoji: '💪', label: '再练练', feedback: '💪 还要再练练！没关系，慢慢来，啵啵会一直陪着你。' }
];

/* 护眼休息提醒：累计 15 分钟提醒一次，之后每 20 分钟再提醒；只提醒、不扣星、不中断 */
const EYE_CARE = { firstMin: 15, repeatMin: 20, snoozeMin: 5 };

/* 家长亲子小任务：每周挑一个，轻松把英语带进生活 */
const PARENT_TASKS = [
  { emoji: '🍎', title: '餐桌小英语', text: '吃饭时指一指水果或餐具，说一个孩子学过的词，例如 apple、milk、water。' },
  { emoji: '🧸', title: '玩具小剧场', text: '拿两个玩具演一演小对话，家长说一句、孩子接一句，说错也没关系。' },
  { emoji: '🔤', title: '字母寻宝', text: '在家里或路边找一找今天描过的字母，找到一个就大声读一读它的字母音。' },
  { emoji: '🌙', title: '睡前小语篇', text: '睡前一起读一篇小语篇，孩子指哪句就点哪句听，读完夸一夸孩子坚持的地方。' }
];

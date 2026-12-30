// All times are relative to the web cut, in seconds.
const categories = {
 all:['All scenes','全部'], long:['Long takes','长镜头'], edit:['Live editing','实时编辑'], characters:['Animals & cartoons','动物与卡通'], photo:['Photorealistic','真人写实'], style:['Stylized','风格化'],
 speak:['Conversation','对话'], touch:['Interaction','物体交互'], move:['Gestures','动作'], voice:['Voice control','音色控制']
};
const scenes = [
 ['bouquet-mixed','zh','photo','voice','','','At the flower stall · Mixed voices','运河边的花摊 · 男女混声','Alternate male and female voices with each line.','每句话交替使用男声和女声。'],
 ['bouquet-female','zh','photo','voice','','','At the flower stall · Female voices','运河边的花摊 · 四种女声','Try four female voices in the same scene.','同一个花摊，四句台词，四种女声。'],
 ['vinyl','zh','photo','voice','Vinyl','唱片','One playlist · Male voices','唱片店的歌单 · 四种男声','Change voices with each line.','每句话换一种音色。'],
 ['ink','en','style','touch','Ink','水墨','The first brushstroke','落笔之前','Start with a single brushstroke.','从简单的一笔开始。'],
 ['kitchen','en','photo','touch','Kitchen','厨房','What’s for dinner?','今晚做点什么？','Ask what we’re cooking today.','问问我今天想做什么菜。'],
 ['coast','zh','photo','touch','Harbor','海港','A pause by the harbor','港湾边的对话','Ask a question, then take a sip.','问完以后，喝一口咖啡。'],
 ['clay','en','style','touch','Clay','黏土','A record for the evening','晚间选曲','Pick a record for tonight.','给今晚挑一张唱片。'],
 ['spool','zh','photo','touch','','','A ribbon for a gift','礼物上的丝带','Bring the blue ribbon closer and reassure me.','把蓝丝带拿近一点，告诉我不用着急。'],
 ['ochre','en','photo','edit','','','A brighter raincoat','雨廊里的金色外套','Turn the navy jacket golden while the rain keeps falling.','雨一直下，把深蓝外套换成金棕色。'],
 ['scarf','zh','style','edit','','','A scarf at sundown','落日花摊的围巾','Give the florist a cream scarf for the evening breeze.','晚风有点凉，给花店小哥加一条米白色围巾。'],
 ['carriage','en','photo','edit','','','First light on the train','晨光照进车厢','Let warm morning light fall across the train carriage.','让清晨的暖光透过车窗照进来。'],
 ['sleeve','zh','photo','edit','','','A new album cover','唱片封套的新图案','Add a blue moon to the blank record sleeve.','在空白的唱片封套上加一轮蓝月。'],
 ['glass','zh','style','edit','','','From amber to ocean blue','琥珀色变成海蓝色','Change the glass from amber to ocean blue.','把玻璃球从琥珀色变成海蓝色。'],
 ['notes','en','photo','touch','','','A plan on paper','把计划写下来','Suggest a simple plan, then put pen to paper.','提个简单的计划，然后动笔记下来。'],
 ['dig','en','style','speak','','','A find in the desert','沙漠里的发现','Show me the pottery fragment in the tray.','带我看看托盘里的陶片。'],
 ['piano','zh','photo','move','','','In the music room','琴房里的第一步','Encourage me with a small gesture.','做个小手势，鼓励我迈出第一步。'],
 ['stars','zh','style','move','','','Twilight at the observatory','天文台的暮色','Invite me to start stargazing.','邀请我一起开始观星。'],
 ['set','en','photo','move','','','An invitation on set','摄影棚里的邀请','Ask me where to begin with an open hand.','摊开手，问我想从哪里开始。'],
 ['science','en','photo','speak','','','Travel or astronomy?','旅行还是天文？','Give me two topics to choose from.','给我两个话题选一选。'],
 ['loom','zh','style','move','','','Back at the loom','回到织机旁','Turn back to me when you’re ready.','准备好了就转过来和我说一声。'],
 ['peak','zh','style','speak','','','Above the mountain clouds','山巅观云','Tell me the table is clear for tonight.','告诉我桌面已经收拾好了。'],
 ['aquarium','zh','photo','speak','','','A minute at the aquarium','水族馆里的一分钟','Take a breath with me as the fish swim by.','陪我看一会儿鱼，做一次深呼吸。'],
 ['stones','zh','photo','touch','','','Two river stones','一大一小两块石头','Turn the larger stone so I can see its texture.','把大一点的石头转过来，让我看看纹理。'],
 ['market','zh','photo','touch','','','From the market to dinner','从菜场到餐桌','Smooth out the bag and help me plan dinner.','把布袋铺平，帮我想想今晚吃什么。'],
 ['library','zh','photo','touch','','','A mug and two books','桌上的杯子与书','Pick up the mug, then slide the books closer.','拿起杯子，再把书推近一点。'],
 ['stretch','en','photo','move','','','A shoulder roll','放松肩膀','Show me how to relax my shoulders.','示范一下怎么放松肩膀。'],
 ['mat','en','photo','speak','','','On the mat','在瑜伽垫上','Can we start standing up?','可以站着开始练习吗？'],
 ['desk','en','photo','touch','','','A break at the desk','办公桌旁的小憩','Take a sip, then use the laptop.','喝口水，再用一下电脑。'],
 ['denim','en','photo','move','','','A moment to reset','整理衣领，放松一下','Adjust your collar and talk me through a short break.','整理一下衣领，带我放松一会儿。'],
 ['red-panda','zh','wildlife','characters','Red panda','小熊猫','A red panda’s choice','小熊猫与一枝竹','Ask whether to wait or reach for the bamboo.','问问我，该继续等，还是伸爪去够竹枝。'],
 ['corgi','en','style','characters','Cartoon corgi','手绘柯基','The runaway loaf','柯基探长的面包疑案','Patrol the village road and investigate a suspicious loaf of bread.','沿着村道巡逻，查查这条可疑的面包。'],
 ['peach','zh','style','characters','Felt peach','毛毡桃子','A taste of courage','勇气是什么味道？','Offer a taste of courage at the peach stand.','在桃子摊前，邀我尝一口勇气。'],
 ['raincloud','en','style','characters','Paper cloud','剪纸雨云','A cloud on duty','今天轮到雨云浇花','Water the rooftop garden and tell me about your lightning eyebrows.','一边给屋顶花园浇水，一边聊聊你的闪电眉毛。'],
 ['orchid','zh','style','move','','','Inside the glasshouse','温室里的兰花','Show me how the orchid is growing.','指给我看这盆兰花长得怎么样。']
].map(([id,lang,style,cat,en,zh,t,z,p,q])=>({id,lang,style,cat,short:[en,zh],title:[t,z],cue:[p,q]}));
const galleryOrder=["aquarium", "corgi", "desk", "bouquet-mixed", "ink", "ochre", "denim", "red-panda", "vinyl", "scarf", "market", "peach", "stones", "raincloud", "carriage", "clay", "stretch", "orchid", "bouquet-female", "sleeve", "library", "kitchen", "peak", "coast", "dig", "piano", "set", "glass", "science", "loom", "spool", "mat", "stars", "notes"];
const explainerChapters=[
  [0,"Keep the rain","雨廊换装"],
  [9.458,"YiMu v1","实时指挥数字人"],
  [17,"Image, voice and cues","输入与控制"],
  [25,"The blue mug","蓝杯与触控板"],
  [40,"Inside the stream","流式生成"],
  [51,"17 frames","音画联合生成"],
  [61.375,"Voice and context","音色与语境"],
  [69,"Distillation and PDMD","四步去噪与长程训练"],
  [82,"Runtime","实时性能"],
  [90,"Evaluation","九项评测"],
  [102,"A/V sync","音画同步"],
  [113,"The mug, revisited","回到蓝杯"],
  [124,"Team","研究团队"],
  [131.5,"Explore YiMu","论文与代码"]
];
const showreelChapters=[[0,'Dialogue','对话'],[11.5,'Interaction','物体交互'],[20.5,'Motion','肢体动作'],[24.25,'Voice','音色'],[33.5,'Live editing','实时编辑'],[49,'Styles','多种画风'],[54,'Beyond human avatars','动物与卡通'],[58,'Long streams','长程生成']];
// Each take has four contiguous 51-frame phrases at 24 fps. The controls
// and the caption tracks both start at the original edit points.
const phraseSeconds=51/24;
const voices={
 'bouquet-mixed':{
  label:['Mixed','混声'],
  lines:[
   ['Warm male','温和男声','Looking for a bouquet today?','今天想买束花吗？'],
   ['Soft female','柔和女声','Is it for a friend,','是送给朋友，'],
   ['Deep male','低沉男声','or for your home?','还是自己放家里？'],
   ['Bright female','明亮女声','Let me pick one out for you.','我帮你挑一束吧。']
  ]
 },
 'bouquet-female':{
  label:['Female','女声'],
  lines:[
   ['High & bright','清亮高音','Looking for flowers today?','今天想买花吗？'],
   ['Soft & airy','轻柔气声','Is it for a friend,','是送给朋友，'],
   ['Low & full','低柔饱满','or for your home?','还是自己放家里？'],
   ['Clear & light','清脆轻快','Let me pick one out for you.','我帮你挑一束吧。']
  ]
 },
 vinyl:{
  label:['Male','男声'],
  lines:[
   ['Clear & firm','清晰有力','What have you been listening to lately?','你最近在听什么歌？'],
   ['Soft & warm','柔和温润','I could use a new playlist.','我想换个歌单。'],
   ['Bright & lively','明亮轻快','If you hear anything good,','要是有好听的，'],
   ['Deep & rich','低沉浑厚','send it my way!','记得分享给我呀。']
  ]
 }
};
// A seek to a shared boundary can leave both adjacent cues on screen in Chrome.
const voiceSubtitles=Object.fromEntries(Object.entries(voices).map(([id,{lines}])=>
 [id,lines.map(([, ,en,zh],i)=>[i*phraseSeconds,(i+1)*phraseSeconds-(i+1 < lines.length ? 0.001 : 0),en,zh])]
));
// Original dialogue and its translation. The audio language is recorded on each scene.
const subtitles={
 ...voiceSubtitles,
 'red-panda':[
  [.94,2.8,'I only wanted a bite.','我本来只想尝一口。'],
  [3.02,4.95,'But this bamboo is just far enough away','可这根竹枝离得刚好，'],
  [5.02,7.12,'to test my patience.','像在考验我的耐心。'],
  [7.4,9.8,'Would you wait or reach for it?','你会先等，还是先伸爪？'],
  [17.8,19.88,'Ha! That’s a bold answer.','哈哈，答案很有勇气。'],
  [20.05,21.54,'All it took was a gentle tug,','我只轻轻一拉，'],
  [21.56,23.36,'and it came right to me.','它就主动来找我了。'],
  [23.68,26.23,'Looks like I won that meeting.','看来这场会议，我赢了。'],
  [32.83,34.6,'The bamboo is my witness.','竹枝作证。']
 ],
 corgi:[
  [.72,2.85,'I am guarding this village road.','我在这条村道上巡逻。'],
  [3,7.17,'One loaf rolled in, and now I have a case.','一个面包滚了过来，我这就有案子了。'],
  [10.5,12.75,'Tell me, would you trust','你说，你会相信'],
  [12.8,15.68,'a loaf that travels alone?','一个独自出门的面包吗？'],
  [16.17,17.48,'I will wait.','我等你回答。'],
  [21.75,24.18,'There. Evidence has moved.','瞧，证物动了。'],
  [24.56,27.97,'My nose is excellent at paperwork.','我的鼻子可擅长文书工作了。'],
  [31.1,33.83,'You think it’s lunch?','你觉得这是午饭？'],
  [33.86,35.18,'Sensible answer.','有道理。'],
  [35.33,37.05,'I respect your instincts.','我相信你的直觉。']
 ],
 peach:[
  [.65,2.53,'Welcome to the Peach Cart!','欢迎光临桃气小车！'],
  [2.74,4.96,'Today we have sunshine-flavored peaches','今天供应阳光味的桃子，'],
  [5.04,7.38,'and a little bit of courage.','还有一点点勇气。'],
  [7.6,9.63,'How would you taste courage?','你觉得勇气该怎么尝？'],
  [11.98,15.08,'I used to think courage meant shouting.','我以前以为勇气是大声喊。'],
  [15.3,17.53,'Then I learned it’s daring to ask a customer,','后来发现，是敢问客人'],
  [17.6,19.17,'“Would you like a taste?”','想不想试一口。'],
  [26.83,28.98,'Ha! Just a bite for you, too?','哈，你也选一小口？'],
  [29.14,30.28,'Good idea.','好主意。'],
  [30.4,32.39,'Look, even the bottle cap heard you.','看，瓶盖都听见了，'],
  [32.66,35.77,'It rushed over to be our tasting spoon.','立刻跑来当试吃勺。']
 ],
 raincloud:[
  [.34,2.93,'My eyebrows look like tiny lightning bolts','我的眉毛像两道小闪电，'],
  [3,4.94,'who got promoted before breakfast.','还没吃早饭就升了职。'],
  [5.1,7.17,'Do you think this planter trusts me?','你觉得这只花盆信得过我吗？'],
  [12.39,14.55,'I heard your answer. Fair point.','听见了。你说得有道理。'],
  [14.61,16.18,'I do look like a storm','我看起来确实像一团暴雨，'],
  [16.21,18.83,'with a watering schedule and opinions.','有浇水计划，还挺有主见。'],
  [20.82,23.09,'Still, this little rooftop garden','不过，这座小小的屋顶花园'],
  [23.11,24.94,'deserves dependable rain,','值得一场准时的雨，'],
  [24.98,27.33,'not dramatic thunder and paperwork.','用不着大张旗鼓地打雷、填表。']
 ],
 ink:[[.1,2.83,'Let’s begin with just one simple line.','我们先从简单的一笔开始吧。']],
 kitchen:[[2.24,3.95,'Let’s start with something simple.','我们先从简单的开始。'],[4.39,6.23,'What would you like to cook today?','今天你想做什么菜？']],
 coast:[[.22,2.96,'What would you like to start with today?','今天你想从哪件事开始？'],[3.76,5.19,'I’m listening.','我会认真听。']],
 clay:[[.16,3.29,'Let’s find a record that suits your evening.','我们挑一张适合今晚听的唱片吧。']],
 spool:[[1.98,4.58,'Let’s start with one small idea.','我们先从一个小想法开始，'],[4.96,6.24,'There’s no rush.','不用着急。']],
 ochre:[[4.56,7.27,'That’s a brighter jacket for a grey afternoon.','这件外套给阴沉的午后添了点亮色。']],
 scarf:[[2.61,3.95,'The evening breeze is a little chilly.','晚风有点凉，'],[4.32,5.84,'This scarf is just right.','围巾正合适。']],
 carriage:[[3.43,6.28,'That sunrise gives our plan a gentler backdrop.','有了这片晨光，做计划都轻松了些。']],
 sleeve:[[.08,3.12,'Take your time. Let the music ease in.','别急，让音乐慢慢进来。']],
 glass:[[6.38,8.34,'Now the ocean blue has set.','现在，海蓝色留住了。']],
 notes:[[.22,3.53,'We can keep the plan simple and adjust it together.','计划可以简单些，我们再一起调整。']],
 dig:[[.22,2.04,'Let’s take a careful look','我们一起仔细看看'],[2.04,4.68,'at the pottery fragment in this tray together.','托盘里的这块陶片。']],
 piano:[[.69,1.84,'If you’d like,','如果你愿意，'],[1.89,3.95,'we can start with one small thing.','我们就从一件小事开始。']],
 stars:[[1.25,3.63,'Ready? Let’s get started.','准备好了，我们开始吧。']],
 set:[[.28,2.19,'Tell me where you’d like to begin.','告诉我，你想从哪里开始？']],
 science:[[.57,3.81,'Would you prefer travel ideas or a little astronomy?','想听旅行建议，还是聊聊天文？'],[4.03,5.8,'We can start with either one.','从哪个开始都可以。']],
 loom:[[2.46,4.77,'When you’re ready, we’ll start here.','准备好就从这里开始。']],
 peak:[[1.04,2.37,'The table is clear.','桌面清爽了，'],[2.37,4.57,'We’ll start here tonight.','今晚就从这里开始。']],
 aquarium:[
  [0,3.2,'Hello, I’m your digital assistant.','你好，我是你的数字人助手。'],
  [3.3,5.8,'It’s lovely to meet you today.','今天很高兴见到你。'],
  [12,15,'The aquarium beside me looks so peaceful.','身旁的水族箱看起来很安静。'],
  [15,17.5,'As the fish glide past,','看着鱼儿慢慢地游过，'],
  [17.5,21.65,'why not pause and take a slow, deep breath?','不妨停下来，轻轻地做一次深呼吸吧。'],
  [29.1,32.1,'If you have a lot to do today,','如果你今天有不少事情要做，'],
  [32.1,37.1,'I can help you gather your thoughts and decide what comes first.','我可以帮你先整理思路，再分清轻重缓急。'],
  [44.1,46.6,'Would you like to talk about your plans,','你想先聊聊今天的安排，'],
  [46.6,49.6,'or start with something light?','还是找个轻松的话题？'],
  [49.6,54.15,'Take your time. We can start with whatever comes to mind.','不用着急，想到什么，就从那里开始。']
 ],
 library:[
  [0,3,'Hello, I’m your digital assistant.','你好，我是你的数字人助手。'],
  [3.3,6.23,'What would you like to tackle first today?','今天想先处理哪件？'],
  [13.7,16.9,'Let’s look at your plans for today,','我们可以先把今天的安排理一理，'],
  [16.9,20.1,'pick the most important thing,','挑出最重要的一件事情，'],
  [20.1,24.93,'and leave a little time for a break. How does that sound?','再给自己留一点休息的时间，好吗？'],
  [30.2,33.99,'Remember to drink some water, even on busy days.','忙碌的时候，也别忘了喝水。'],
  [34,39.95,'If you run into a problem, we can break it into smaller steps.','如果遇到难题，我们可以把它拆成几个小步骤。'],
  [48.7,51.85,'The books right here can spark new ideas, too.','手边的书本也能带来新思路。'],
  [51.85,54.4,'What are you curious about lately?','你最近想学些什么？'],
  [54.4,57.8,'Tell me and we’ll get started together.','告诉我，我们一起开始。']
 ],
 market:[
  [0,2.97,'Hello, I’m your digital assistant.','你好，我是你的数字人助手。'],
  [3.3,5.57,'What would you like to talk about today?','今天想聊什么？'],
  [8.68,11.37,'I have a cloth bag right here.','这个布袋就在手边。'],
  [11.37,14.16,'You can take it grocery shopping.','出门买菜时，可以带上它。'],
  [14.16,17.24,'It’s handy and saves on single-use bags.','少用一次性袋子，很方便。'],
  [22.6,25.89,'Before you shop, check what you have at home.','买菜前先看看家里还剩什么，'],
  [25.89,28.65,'Then make a short list.','再列一张简单的清单。'],
  [28.65,33.06,'You’ll buy only what you need and waste less.','这样不容易买多，也能少浪费。'],
  [39.1,42,'If you want to keep it simple today,','如果今天不想太费心，'],
  [42,46,'try a vegetable soup with a side of rice or bread.','可以做一份蔬菜汤，再配一点主食。'],
  [46,49.3,'Do you like it light or rich?','你喜欢清淡，还是浓郁？'],
  [53,55,'Tell me what you like.','告诉我你的口味，'],
  [55,58.9,'Let’s plan tonight’s dinner together.','我们一起安排今天的晚餐吧。']
 ],
 stones:[
  [0,3.53,'Hello, I’m your digital assistant.','你好，我是你的数字人助手。'],
  [3.7,5.97,'What shall we talk about today?','今天想聊点什么呢？'],
  [11.43,13.55,'There are two stones here on the table.','桌上这两块石头，'],
  [13.55,16.87,'One large, one small. Both are smooth and rounded.','一大一小，表面都很圆润。'],
  [17,19.62,'Start by looking at their colors.','你可以先看看它们的颜色。'],
  [26.35,29.52,'I just turned the larger stone a little','刚才我把大石头轻轻转了转，'],
  [29.53,31.3,'and put it back where it was.','再放回原处。'],
  [31.3,35.35,'Notice how the texture changes from a different angle.','换个角度看看，纹理也会变化。'],
  [40.53,45.22,'If you like, I can help you plan your day,','如果你愿意，我可以陪你整理今天的计划，'],
  [45.3,48.89,'or we can talk about what we’ve noticed around us.','也可以一起聊聊身边的发现。'],
  [54.1,57.97,'What comes first, the stones or today’s plans?','你想先聊石头，还是今天的安排？']
 ],
 stretch:[[5.02,9.52,'If you’ve been sitting for a while, try relaxing your shoulders.','如果你已经坐了一阵子，试着放松一下肩膀。']],
 mat:[[.6,4.04,'This mat gives us a comfortable place to begin.','这张垫子让我们能舒服地开始练习。'],[4.04,6.81,'If you’d rather stay standing, that’s fine too.','如果你想站着练，也没问题。'],[7.01,9.37,'Tell me how you’re feeling,','告诉我你现在的感受，'],[9.37,12.48,'and I’ll help you choose a gentle next step for your day.','我会帮你选一个轻松的动作，开始今天的练习。']],
 desk:[
  [.65,3.63,'We can sort out your priorities, plan a meal,','我们可以理清事情的轻重缓急，安排一顿饭，'],
  [3.63,6.23,'or make a little room for a break.','或者留点时间休息。'],
  [6.23,10.36,'Sometimes one small step makes the day feel easier.','有时迈出一小步，就能让一天轻松些。'],
  [17.46,20.56,'This quiet spot is a nice reminder to slow down.','这个安静的角落提醒我们可以慢一点。'],
  [20.65,23.9,'Even a brief pause can help you notice what matters','哪怕只是短暂停留，也能让你看清什么更重要，'],
  [23.9,26.85,'before you move on to the next task.','然后再开始下一项任务。'],
  [34.64,38.42,'If you have a busy afternoon, tell me what’s on your mind.','如果你下午很忙，跟我说说你在想什么。'],
  [38.55,41.83,'We can choose one useful task, keep it manageable,','我们可以选一件有用的事，量力而行，'],
  [41.83,44.87,'and leave some space for a proper rest.','再留点时间好好休息。'],
  [47.41,48.8,'Take your time.','慢慢来。'],[48.81,50.54,'I’m here when you’re ready.','等你准备好了，我就在这儿。']
 ],
 denim:[
  [4.81,7.9,'If you need a quick reset, let your shoulders relax','如果你想快速调整一下，先放松肩膀，'],
  [7.9,9.82,'and take one slow breath.','再慢慢地深呼吸一次。'],
  [9.82,13.14,'Then choose one small task to start with.','然后选一件小事做起。'],
  [15.51,18.59,'Whenever you’re ready, tell me what you’d like to do.','准备好以后，告诉我你想做什么。']
 ],
 orchid:[[1.21,4.24,'The flowers are open and the leaves stand tall.','花朵舒展，叶片挺立。']],
 rise:[[.19,4.93,'Sometimes a short rest helps us return to the day with fresh attention.','有时短暂的休息就能让我们重新集中注意力。']]
};
const durations={"red-panda": 35.21, "corgi": 37.34, "peach": 36.17, "raincloud": 30.02, "bouquet-mixed": 8.5, "bouquet-female": 8.5, "aquarium": 60.3, "ink": 4.83, "desk": 50.71, "ochre": 7.33, "denim": 20.38, "vinyl": 8.53, "scarf": 5.92, "market": 60.21, "stones": 60.21, "carriage": 6.33, "clay": 6.8, "stretch": 9.67, "orchid": 4.38, "sleeve": 6.58, "library": 60.21, "kitchen": 6.46, "peak": 5.04, "coast": 13.9, "dig": 5.11, "piano": 4.29, "set": 4.08, "glass": 8.46, "science": 5.88, "loom": 5.1, "spool": 6.42, "mat": 12.9, "stars": 3.71, "notes": 6.83};

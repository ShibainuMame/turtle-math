// Append-only itinerary. Saves reference the visit number, not the translated text.
// Each row holds a location, its illustration, a line of dialogue and optional discovery.
const voyages = [
  {name:"うみの たからさがし", lead:"ひかる かいがらを おってみよう！", places:[
    ["サンゴの もり","coral","あれ？ かいがらに ちずが あるよ！"],
    ["かいてい どうくつ","seaGrotto","あわの むこうに ふねの かげ！"],
    ["ちんぼつせん","wreck","ふねの まどから うたが きこえるよ。"],
    ["イルカの ひろば","dolphin","イルカさんの うただ！ いっしょに およごう！","pod"],
    ["しんじゅの ひろば","greatPearl","しんじゅを ならべたら みちが できた！"],
    ["かいていの おしろ","coralKeep","うたに あわせて たからばこが ひらいたよ！"],
  ]},
  {name:"きょうりゅうの しま", lead:"だれの あしあと かな？", places:[
    ["おおきな もり","tree","きの はっぱに おおきな はがた！"],
    ["きょうりゅうの あしあと","tracks","あしあとに あめが たまって いけに なったよ。"],
    ["きりの たき","falls","たきの むこうで もくもく けむり！"],
    ["かざん","lavaPeak","やまの うらから がおーって きこえたよ。"],
    ["きょうりゅうの おか","trike","おおきな つのの おともだち！ どこへ いくの？"],
    ["シダの こみち","plant","ちいさな こえが するね。ぴよぴよ！"],
    ["たまごの す","eggNest","ぴきっ！ たまごから あかちゃんが うまれた！","hatch"],
    ["ひみつの どうくつ","seaGrotto","あかちゃんの おうちだ！ きねんの たまごを どうぞ。"],
  ]},
  {name:"うちゅうへの たび", lead:"まいごの ほしを おうちに とどけよう！", places:[
    ["ロケット はっしゃ","rocket","さん、にい、いち！ そらへ しゅっぱつ！"],
    ["おつきさま","moon","ふわり。つきに あしあとが ついたよ。"],
    ["ながれぼしの みち","comet","ちいさな ほしが ついてきた！","shoot"],
    ["わっかの わくせい","planet","わっかを すべって ひとまわり！"],
    ["うちゅう ステーション","station","ピポパ！ だれかが よんでる。"],
    ["そらとぶ UFO","ufo","まあるい ふねの ドアが ひらいたよ。","saucer"],
    ["うちゅうじんの まち","alien","ほしの おうちを おしえてくれたよ。"],
    ["ぎんがの かわ","cosmic","おさかなの しっぽが やじるしに なった！"],
    ["つきの もん","lunarKeep","まいごの ほしが ぴかぴか わらったよ。"],
    ["ほしの おうこく","shrine","おかえり、おほしさま！ こうらにも ほしが いっぱい！"],
  ]},
  {name:"ようせいの もり", lead:"ちいさな たねに はなを さかせよう！", places:[
    ["おはなばたけ","flower","かぜに のって たねが とんできた！"],
    ["こりすの にわ","squirrel","りすさんが ふかふかの つちを くれたよ。"],
    ["きのこの おうち","mushroomHut","まどに ちいさな みずさしが あるよ。"],
    ["ことりの えだ","bird","ことりさん、おみずは どこかな？"],
    ["はなの アーチ","cherryTree","はなびらが みちを つくったよ。"],
    ["ようせいの かくれが","fairy","ようせいさんが ひかりの こなを ふわり！","fairy"],
    ["まほうの いずみ","fountain","ひとしずくで めが でたよ！"],
    ["かえるの いけ","frog","けろけろ うたうと くきが のびる！"],
    ["ひかる おおきな き","tree","きの えだに ひかる つぼみが いっぱい。"],
    ["あまい こみち","candyHut","はちみつの かおりが してきたね。"],
    ["つぼみの もん","flowerCup","つぼみが ひらいた！ なかに かぎが あるよ。"],
    ["ようせいの おしろ","fairyKeep","おしろじゅうに はなが さいた！ まほうの つえだよ。"],
  ]},
  {name:"こおりの おしろ", lead:"ゆきの くにに あかりを ともそう！", places:[
    ["ゆきの もり","tree","ふわふわの ゆきに ちいさな あしあと。"],
    ["ゆきの はな","flake","てのひらに はなの かたちの ゆき！"],
    ["こおった みずうみ","frozen","こおりの したを だれかが すいすい。"],
    ["あざらしの いわ","seal","あざらしさんが こおりの そりを くれたよ。"],
    ["そりの さか","moonPillow","すいーっ！ しろい さかを ひとっとび！"],
    ["ペンギンの むら","penguin","ペンギンさんと あかりを さがそう！"],
    ["つららの トンネル","polarGem","つららが ちりんと なったよ。"],
    ["こおりの どうくつ","seaGrotto","こおりの なかで ほしが ひかってる！"],
    ["あおい ランタン","glowLamp","ほしの あかりを ランタンに いれよう。"],
    ["ゆきの ひろば","starGlobe","あかりを かざすと ゆきが おどったよ。"],
    ["きたの うみ","calf","クジラさんが そらを みてる！"],
    ["オーロラの おか","aurora","わあ！ そらに ひかりの カーテン！","veil"],
    ["にじいろの こおり","polarGem","ひかりが こおりに うつって きれいだね。"],
    ["こおりの もん","ice","ランタンで もんを てらすよ。せーの！"],
    ["こおりの きゅうでん","palace","まどが ぜんぶ ひかったよ！ こおりの おうかんだ！"],
  ]},
  {name:"にじの くに", lead:"なないろの ひかりで はしを かけよう！", places:[
    ["くもの ひろば","cloud","くもに のったら ふわふわ はねた！"],
    ["あかい おはな","flower","おはなから あかい ひかりを もらったよ。"],
    ["みかんの おか","fruit","ころころ みかんの オレンジいろ！"],
    ["おひさまの とう","sunClock","おひさまから きいろい ひかり！"],
    ["みどりの こずえ","treeHut","はっぱの しずくが みどりに ぴかり。"],
    ["あおい そら","bird","ことりさんの はねは そらの あお！"],
    ["よぞらの いけ","moon","おつきさまの かげは ふかい あいいろ。"],
    ["すみれの みち","bloomShell","むらさきも そろった！ ぜんぶで なないろ！"],
    ["にじの はし","arch","なないろを ならべたら はしに なった！"],
    ["つばさの おか","pegasus","ぱたぱた！ しろい はねが おちてきたよ。"],
    ["ユニコーンの にわ","unicorn","ユニコーンさんが つので そらを とんとん！"],
    ["おとの ひろば","seaHarp","にじが はじけて おんぷに なったよ。"],
    ["うたう ことり","musicBox","ことりさんが つづきを うたってくれた！"],
    ["まほうの クリスタル","amethyst","うたに あわせて すいしょうが ひかるよ。"],
    ["ひかりの かぎ","wingKey","すいしょうの なかから かぎが とびだした！"],
    ["ドラゴンの たに","dragon","ドラゴンさんが かぎを うけとめたよ！"],
    ["にじの ダンス","unicorn","ふたりが くるり！ そらに おおきな にじ！","duet"],
    ["ふうせんの そら","skyBalloons","ふうせんで おしろまで とんでいこう。"],
    ["なないろの もん","fairyKeep","かぎを まわすよ。いっしょに あけよう！"],
    ["にじいろの おしろ","prism","みんなが まってたよ！ いっしょに ここまで これたね！"],
  ]},
];

const itinerary=voyages.flatMap(v=>v.places);
const departures=voyages.map(v=>itinerary.indexOf(v.places[0]));
const worldAt=i=>departures.filter(n=>n<=i).length-1;
const logbook=()=>state.lessons?.journey || {starts:[],visits:[]};
const prizeAt=w=>lookup(voyagePrizes[w][0]);
let atlasReturn=false;

function voyageRoute(){
  const step=logbook().visits.length;
  if(step>=itinerary.length) return -1;
  const last=lessonData(state).lastPlayed || [];
  const options=[0,1,2,3].map(i=>(i+step)%4).filter(i=>suggestedLevel(i));
  if(step%3===2) options.sort((a,b)=>(last[a]||0)-(last[b]||0));
  return options[0] ?? -1;
}

// Called in the lesson's save transaction, never by replay or rendering.
function visitPlace(g){
  const book=logbook(), i=book.visits.length, w=worldAt(i);
  if(i===itinerary.length || g.voyageStep!=null || g.rehearsal) return;
  lessonData(state).journey=book;
  book.starts[w] ??= g.startedAt || Date.now();
  if(!g.stamped) return;
  g.voyageStep=i;
  book.visits.push({at:Date.now(),r:route,bonus:g.suggested===route});
  function award(n){
    const id=prizeAt(n).id;
    if(!state.items.includes(id)) state.items.push(id);
  }
  if(i+1===itinerary.length || worldAt(i+1)!==w) award(w);
  if(i+1===itinerary.length) award(voyages.length);
}

function placeIcon(id){
  if(id==="cloud") return svg(paint("M20 61C-4 61 1 31 20 32C25 5 60 11 59 33C81 30 82 61 60 61Z",white));
  if(id==="arch") return svg(arch());
  if(id==="fairy") return svg(wonderArt(id));
  if(id==="tracks") return svg(oval(40,51,21,16,"#965437")+repeat(3,i=>oval(20+i*20,25-i%2*9,8,11,"#965437")));
  return svg(itemArt(id));
}
function atlasButton(){
  const next=itinerary[logbook().visits.length];
  return btn("atlas",placeIcon(next?.[1]||"worldCup")+
    "<span>ぼうけん"+(next&&!wishes().length?"<br>つぎは "+next[0]:"")+"</span>","atlas-link");
}
function voyageMemory(i,date){
  const [name,id]=itinerary[i];
  return `<article class="memory">${placeIcon(id)}<div><small>${date}</small>${name} に ついたよ！</div>${btn("visit:"+i,"みる","primary")}</article>`;
}
function encounter(kind){
  const cast={pod:["dolphin","dolphin"],hatch:["eggNest","baby"],shoot:["comet","comet"],
    saucer:["ufo","comet"],fairy:["fairy","dewWand"],veil:["aurora"],duet:["unicorn","dragon"]};
  if(!kind) return "";
  return `<div class="encounter ${kind}">${kind==="veil"?svg(wonderArt("veil")):cast[kind].map(placeIcon).join("")}</div>`;
}
function arrival(i){
  const [name,id,line,event]=itinerary[i], visit=logbook().visits[i];
  return `<div class="arrival"><div class="crossing">${turtle("happy",state.wear)}${placeIcon(id)}</div>
    ${encounter(event)}<strong>${name}</strong><br>${line}
    ${visit.bonus?"<small>おすすめの "+routes[visit.r].name+" に ちょうせん！ すてき！</small>":""}
    ${btn("narrate:"+i,"おはなしを きく","primary")}</div>`;
}
function journeyResult(g){
  const i=g.voyageStep;
  if(i==null) return g.mini && g.suggested===route ? "<p>おすすめに ちょうせん！ やったね！</p>" : "";
  const w=worldAt(i), end=i+1===(departures[w+1]??itinerary.length);
  return `<div class="journey-result">${arrival(i)}
    ${end?prizeCard(w,true):""}${btn("atlas:"+w,"ちずを みる")}</div>`;
}
function prizeCard(w,done){
  const gift=prizeAt(w);
  return `<div class="atlas-gift">${goalArt(gift)}<span>${done?"もらったよ！":"ゴールの おたから"}<br>${gift.name}</span></div>`+
    (done && w===5 ? '<div class="atlas-gift">'+goalArt(prizeAt(6))+'ぜんぶ クリア！ '+prizeAt(6).name+'</div>' : "");
}
function atlasLandscape(w){
  const distant=(id,x,y,k)=>group("translate("+x+" "+y+") scale("+k+")",placeIcon(id).split(">").slice(1).join(">").replace("</svg>",""));
  const ground=path("M0 330Q120 240 380 345T800 300V400H0Z","#ffffff55");
  const stars=repeat(24,i=>shine(i*173%800,12+i*67%365,.4+i%3*.25));
  switch(w){
    case 0:return repeat(24,i=>oval(i*173%800,i*47%360,4+i%9,4+i%9,"#ffffff45"))+
      path("M0 340Q250 397 490 337T800 353V400H0Z","#ffe9b5")+stamp("coral",-23,240,2)+stamp("plant",686,250,2);
    case 1:return path("M0 310L216 28L350 212L580 38L800 286V400H0Z","#5b998f")+ground+stamp("tree",-55,180,3)+stamp("tree",650,206,2.6);
    case 2:return stars+oval(695,70,78,78,"#f69baf")+group("rotate(-23 695 70)",oval(695,70,120,21,"none",'stroke="#ffe1a2" stroke-width="10"'))+stamp("ufo",-15,232,1.8);
    case 3:return ground+stamp("tree",-80,-45,4)+stamp("tree",630,-40,4)+repeat(10,i=>stamp("flower",i*84,315+i%3*16,.81));
    case 4:return stars+group("scale(10 4)",wonderArt("veil"))+repeat(6,i=>path("M"+(i*170-135)+" 400l150 -"+(140+i%3*42)+" 150 224Z","#d4faffbe"))+ground;
    case 5:return stars+group("translate(70 -52) scale(8)",arch())+repeat(10,i=>distant("cloud",i*90-53,262+i%3*26,1.85));
  }
}
function board(w,cleared){
  const rows=voyages[w].places, cols=[3,3,4,4,4,5][w], height=Math.ceil((rows.length+1)/cols);
  const coords=Array.from({length:rows.length+1},(_,j)=>{
    const row=Math.floor(j/cols), pos=j%cols;
    return [11+78*(row%2?cols-1-pos:pos)/(cols-1),86-72*row/(height-1)+Math.sin(j*2+w)*2];
  });
  const road=pts=>"M"+pts.map(([x,y])=>x*8+" "+y*4).join("L");
  const trail=path(road(coords),"none","#30506669",24)+path(road(coords),"none","#fff4d8",18)+
    '<g stroke-dasharray="4 17">'+path(road(coords),"none","#aa8566",5)+'</g>'+
    (cleared?path(road(coords.slice(0,cleared+1)),"none","#ffc347",12):"");
  return `<div class="atlas-board realm${w}">${svg(atlasLandscape(w)+trail,800,400,'preserveAspectRatio="none" class="terrain"')}`+
    coords.map(([x,y],j)=>{
      const place=rows[j-1], i=departures[w]+j-1, here=j===cleared;
      const css="stop "+(here?"here":j<cleared?"visited":j===cleared+1?"next-stop":"future");
      return `<button class="${css}" aria-label="${place?.[0]||"スタート"}" style="left:${x}%;top:${y}%"
        ${place&&j<=cleared?'data-do="visit:'+i+'"':"disabled"}>
        ${here?turtle("happy",state.wear):placeIcon(place?.[1]||"shell")}
        <b>${j===0?"S":j<cleared?"✓":j}</b></button>`;
    }).join("")+"</div>";
}
function showAtlas(w=worldAt(logbook().visits.length), replay){
  const {starts,visits}=logbook(), v=voyages[w], size=v.places.length;
  const count=Math.min(size,visits.length-departures[w]), done=count===size;
  const next=v.places[Math.max(0,count)], r=voyageRoute();
  const date=t=>new Date(t).toLocaleDateString("ja-JP");
  atlasReturn=page==="result" || (page==="atlas" && atlasReturn);
  const story=replay!=null ? arrival(replay)+btn("atlas:"+w,"ちずに もどる") :
    done ? '<strong>ゴール！</strong>'+ (w<5?btn("atlas:"+(w+1),"つぎの ぼうけん","primary"):"みんなと だいぼうけん！") :
    count<0 ? "まえの ぼうけんの つづきだよ" :
    `<div class="atlas-next">${placeIcon(next[1])}<div>つぎは<br><strong>${next[0]}</strong></div></div>
    <small>ちょこっと ${treasure(state).mini} / 3</small>
    ${r>=0?"おすすめ "+challenge(r):""}${btn("learn","すきな さんすう")}`;
  panel("atlas","さんすう ぼうけん",`
    <div class="atlas-title">${w?btn("atlas:"+(w-1),"‹"):""}
    ${w+1}. ${v.name}　${Math.max(0,count)}/${size}
    ${w<5?btn("atlas:"+(w+1),"›"):""}</div>
    <div class="atlas-layout">${board(w,count)}
    <div class="atlas-info">${v.lead}${story}${prizeCard(w,done)}
    <small>${starts[w]?"しゅっぱつ "+date(starts[w]):""}
    ${done?"ゴール "+date(visits[departures[w]+size-1].at):""}</small>
    ${replay!=null?"<small>"+date(visits[replay].at)+" に はっけん</small>":count>0?"<small>とおった ばしょを おすと おはなしが みられるよ</small>":""}</div></div>`,"happy");
}

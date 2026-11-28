'use strict';
const titles = {
  home:'家长首页', install:'安装指引', login:'家长验证', password:'设置新密码',
  device:'设备检查', interval:'观看间隔', filters:'练习范围', bank:'题库与更新',
  scope:'年级与学科', watch:'观看与到点提醒', quiz:'答题', done:'领取续看票', failure:'播放异常'
};
const state = {minutes:20, draft:20, unit:1, level:0, kind:0, previewGrade:6, previewSubject:'英语', selected:[1,0,0],
  active:false, permission:false, update:'', index:0, review:false, message:'',
  pin:'123456', input:'', first:'', upper:false, exit:false, paused:false};
const units=['全册','Amazing places','Getting together','Healthy life','Managing money well','Exploring space','Energy, nature and us','Learning in museums'];
const levels=['简单','中等','较难'], kinds=['混合','选择','判断'];
const questions=[
  ['Where did you go on Saturday?','Mia 想知道你周六去了哪里。',['With my dad.','To a small island.','By boat.'],1,'想一想，where 问的是地点、人物还是方式？','Where 询问地点。To a small island 表示去了一个小岛。'],
  ['Yesterday, we ____ up a hill.','旅行日记里缺了哪个词？',['climb','climbing','climbed'],2,'Yesterday 表示事情发生在昨天。','昨天发生的动作要用过去式 climbed。'],
  ['I walked across the old bridge.','Leo 是步行过桥的。',['正确','错误'],0,'留意句中表示动作的词。','Walked across 表示步行穿过。']
];
const page=document.querySelector('#page'), jump=document.querySelector('#jump');
let screen='home';
function btn(label, action, cls=''){return '<button class="'+cls+'" data-act="'+action+'">'+label+'</button>'}
function primary(label, action){return btn(label,action,'primary')}
function intro(over,title,desc,actions=''){return '<section><div class="over">'+over+'</div><h1>'+title+'</h1><p class="detail">'+desc+'</p>'+actions+'</section>'}
function actions(...items){return '<div class="actions">'+items.join('')+'</div>'}
function ticket(label,value,sub,stub){return '<section class="ticket"><div class="face"><div class="over">'+label+'</div><div class="number">'+value+'</div><div class="detail">'+sub+'</div></div><div class="stub spread"><span>'+stub+'</span><i class="bars" aria-hidden="true"></i></div></section>'}
function split(a,b){return '<div class="split">'+a+b+'</div>'}
function tile(title,desc,action){return btn(title+'<span>'+desc+'</span>',action,'tile')}
function choices(list,selected,prefix){return '<div class="pillrow">'+list.map((v,i)=>btn(v,prefix+i,i===selected?'picked':'')).join('')+'</div>'}
function keyboard(){
  const letters=state.upper?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz';
  return '<div class="panel"><p class="over">'+(screen==='login'?'输入家长密码':(state.first?'再次输入新密码':'输入新密码'))+'</p><div class="code" aria-live="polite">'+('•'.repeat(state.input.length)||'＿')+'</div><div class="keypad">'+
  ('1234567890'+letters).split('').map(c=>btn(c,'key:'+c)).join('')+btn('大小写','case','wide')+btn('删除','erase','wide')+'</div>'+
  actions(primary(screen==='login'?'验证密码':'确认密码','submit'))+'<div class="feedback" role="status">'+state.message+'</div></div>';
}
const views={
 home(){
   return '<div>'+split(intro('家庭观看设置','家长首页','选择观看间隔和练习单元。到点做完三道题，就能接着看。',
   actions(primary(state.active?'暂停守护':'开启观看守护','toggle'),btn('试做三道题','sample'))),
   ticket('每轮可看',state.minutes+' <small style="font-size:.32em">分钟</small>','答完 3 道题，领张续看票','六年级英语 · '+(state.unit?'单元 '+state.unit:'全册'))) +
   '<div class="mini">'+tile('观看间隔',state.minutes+' 分钟','go:interval')+tile('练习范围','六年级英语 · '+levels[state.level],'go:filters')+tile('题库管理','人教 PEP · 六上','go:bank')+'</div></div>';
 },
 install(){return split(intro('首次使用','把续看票装到电视','将存有测试 APK 的 U 盘插入电视，准备好遥控器。',actions(primary('查看设备检查','go:device'))),
 '<div class="sheet"><p class="over">U 盘安装</p><h2>打开电视文件管理</h2><p class="summary">① 选中 U 盘里的续看票 APK。<br>② 按电视上的提示确认安装。<br>③ 选择「打开」，进入家长验证。</p></div>')},
 login(){return '<div class="columns">'+intro('家长专区',state.exit?'家长临时结束':'验证家长身份',state.pin==='123456'?'首次使用请输入 123456。用方向键选字符，按确认键输入。':'输入已设置的密码继续。')+keyboard()+'</div>'},
 password(){return '<div class="columns">'+intro('账户设置','换一个家长密码','使用 6～12 位字符，至少包含一个字母和一个数字。',actions(btn('稍后设置','go:home')))+keyboard()+'</div>'},
 device(){return split(intro('启用前检查','准备好这台电视','开启权限后，可先模拟一次暂停。真机菜单名称以电视上的提示为准。',actions(primary(state.permission?'进入观看演示':'模拟授权并自检',state.permission?'enable':'permit'),btn('安装帮助','go:install'))),
 '<div class="sheet"><p class="over">测试设备</p><h2>小米 S65 Mini LED</h2><p class="summary">通知访问　'+(state.permission?'已允许':'待开启')+'<br>在上层显示　'+(state.permission?'已允许':'待开启')+'<br>腾讯视频电视端　'+(state.permission?'模拟通过':'待测试')+'</p></div>')},
 interval(){return split(intro('家长设置','每次看多久？','5 至 60 分钟，可按一分钟调整。保存后从下一轮生效。',actions(primary('保存间隔','saveTime'),btn('返回','go:home'))),
 '<div>'+ticket('观看间隔',state.draft+' <small style="font-size:.32em">分钟</small>','亮屏播放时累计','待机和答题期间暂停计时')+'<div class="pillrow">'+btn('−1 分钟','minus')+btn('＋1 分钟','plus')+[5,20,40,60].map(v=>btn(v+'','time:'+v,state.draft===v?'picked':'')).join('')+'</div></div>')},
 filters(){const [u,l,k]=state.selected;return '<div class="columns">'+intro('家长设置','这轮练什么？','六年级 · 英语 · 人教 PEP 上册。按孩子本周的学习进度选择。',actions(primary('保存范围','saveFilter'),btn('年级与学科','go:scope'),btn('返回','go:home')))+'<div class="panel"><p class="over">单元</p><div class="row">'+btn('上一单元','prevUnit')+'<b>'+ (u?(u===7?'复习':'U'+u)+' · ':'')+units[u]+'</b>'+btn('下一单元','nextUnit')+'</div><br><p class="over">难度</p>'+choices(levels,l,'level:')+'<p class="over">题型</p>'+choices(kinds,k,'kind:')+'<p class="detail">'+count()+' 道符合条件，每轮需要 3 道。</p><div class="feedback" role="status">'+state.message+'</div></div></div>'},
 scope(){const usable=state.previewGrade===6&&state.previewSubject==='英语';return '<div class="columns">'+intro('练习范围','年级与学科','题库按教材和册次区分，先确认学校正在使用的版本。',actions(primary('选择教材与单元','selectBook'),btn('返回','go:filters')))+'<div class="panel"><p class="over">年级</p>'+choices(['一年级','二年级','三年级','四年级','五年级','六年级','七年级','八年级','九年级'],state.previewGrade-1,'grade:')+'<p class="over">学科</p>'+choices(['语文','数学','英语'],['语文','数学','英语'].indexOf(state.previewSubject),'subject:')+'<p class="summary">'+(usable?'人教 PEP · 六年级上册 · 63 题':'此组合暂无同步教材包')+'</p><p class="feedback">'+state.message+'</p></div></div>'},
 bank(){return split(intro('离线题库','我的题库','断网也可以练习。更新时可继续使用已安装的版本。',actions(primary('模拟检查更新','update'),btn('选择单元','go:filters'))),'<div class="ticket"><div class="face"><p class="over">人教 PEP · 六年级上册</p><h2>英语单元练习</h2><div class="number">63 <small style="font-size:.3em">题</small></div><p class="detail">6 个教学单元 ＋ 1 个复习单元<br>2026 年 6 月第 1 版 · 自编试用题</p></div><div class="stub" role="status">'+(state.update||'本机已安装 · 题包 v1')+'</div></div>')},
 watch(){return split(intro('播放流程演示','观看中','计时结束后，先确认节目已暂停，再显示本轮题目。',actions(primary('模拟时间到','sample'),btn('模拟暂停失败','go:failure'))),ticket('本轮剩余',state.minutes+':00','腾讯视频电视端 · 点播节目','播放时计时'))},
 quiz(){const q=questions[state.index];return '<div class="quiz"><div><p class="over">六上英语　/　Unit 1 · 示例题组</p><div class="steps">'+questions.map((_,i)=>'<i class="'+(i<=state.index?'on':'')+'"></i>').join('')+'</div><p class="over">第 '+(state.index+1)+' 题，共 3 题</p><h1>'+q[0]+'</h1><p class="detail">'+q[1]+'</p></div><section><div class="stack">'+(state.review?'<h2>答对了</h2><p class="summary">'+q[5]+'</p>'+primary(state.index===2?'领取续看票':'下一题','advance'):q[2].map((v,i)=>btn('<i>'+String.fromCharCode(65+i)+'</i>'+v,'answer:'+i,'choice')).join(''))+'</div><div class="feedback" role="status">'+state.message+'</div>'+btn('家长临时结束','exit')+'</section></div>'},
 done(){return split(intro('本轮完成','续看票到手了','三道题都答对了。按确认键，回到刚才的节目。',actions(primary('继续观看','resume'),btn('模拟续播失败','resumeFailure'))),ticket('本次通过','3 / 3','六上英语 · Amazing places','本轮续看票'))},
 failure(){return split(intro('需要家长帮助',state.paused?'节目需要手动继续':'节目未能暂停',state.paused?'原播放会话发生变化，请回到刚才的节目并按播放键。':'这个播放器没有确认暂停。请家长检查权限，并重新测试。',actions(primary('家长检查','checkLogin'),btn('返回观看演示','go:watch'))),ticket('本机诊断','—','腾讯视频电视端 · 模拟状态',state.paused?'自动续播未完成':'暂停未确认'))}
};
function count(){const [unit,,kind]=state.selected;return (unit===0?7:1)*[3,2,1][kind]}
let afterLogin='home';
function render(){
  page.innerHTML=views[screen]();jump.value=screen;
  document.querySelector('#location').textContent=titles[screen];
  document.querySelector('#system').textContent=screen==='quiz'||screen==='done'?'练习演示 · 第 1 组':'守护'+(state.active?'已开启':'待开启');
}
function go(name){
  screen=name;state.message='';state.input='';state.first='';
  if(name==='filters')state.selected=[state.unit,state.level,state.kind];
  if(name==='interval')state.draft=state.minutes;
  if(name==='quiz'){state.index=0;state.review=false}
  history.replaceState(null,'','#'+name);render();
  page.querySelector('button')?.focus({preventScroll:true});
}
function submit(){
  if(screen==='login'){
    if(state.input!==state.pin){state.input='';state.message='密码有误，请重新输入。';return}
    if(state.exit){state.active=false;state.exit=false;return go('home')}
    const dest=afterLogin;afterLogin='home';return go(dest==='home'&&state.pin==='123456'?'password':dest);
  }
  if(!/^(?=.*[a-zA-Z])(?=.*[0-9])[a-zA-Z0-9]{6,12}$/.test(state.input)){state.message='请输入 6～12 位字母和数字组合。';return}
  if(!state.first){state.first=state.input;state.input='';state.message='请再输入一次。';return}
  if(state.input!==state.first){state.message='两次密码不同，请重新确认。';state.input='';return}
  state.pin=state.input;return go('home');
}
function act(action){
 const [cmd,arg]=action.split(':');
 if(cmd==='go')return go(arg);
 if(cmd==='toggle'){if(!state.active)return go('device');state.exit=true;return go('login')}
 if(cmd==='enable'){state.active=true;return go('watch')}
 if(cmd==='exit'){state.exit=true;return go('login')}
 if(cmd==='checkLogin'){afterLogin='device';return go('login')}
 if(cmd==='sample'){state.paused=false;return go('quiz')}
 if(cmd==='resumeFailure'){state.paused=true;return go('failure')}
 if(cmd==='resume'){state.paused=false;return go('watch')}
 if(cmd==='saveTime'){state.minutes=state.draft;return go('home')}
 if(cmd==='saveFilter'){if(count()>=3){[state.unit,state.level,state.kind]=state.selected;return go('home')}state.message='本轮题量不足，请选全册或混合题型。'}
 if(cmd==='advance'){if(state.index===2)return go('done');state.index++;state.review=false;state.message=''}
 if(cmd==='answer'){if(+arg===questions[state.index][3]){state.review=true;state.message=''}else state.message=questions[state.index][4]}
 if(cmd==='permit')state.permission=true;
 if(cmd==='grade'){state.previewGrade=+arg+1;state.message=''}
 if(cmd==='subject'){state.previewSubject=['语文','数学','英语'][+arg];state.message=''}
 if(cmd==='selectBook'){if(state.previewGrade===6&&state.previewSubject==='英语')return go('filters');state.message='请选择已安装教材的年级和学科。'}
 if(cmd==='update')state.update='已是最新版本 · 当前 63 题';
 if(cmd==='plus'||cmd==='minus')state.draft=Math.max(5,Math.min(60,state.draft+(cmd==='plus'?1:-1)));
 if(cmd==='time')state.draft=+arg;
 if(cmd==='prevUnit'||cmd==='nextUnit')state.selected[0]=(state.selected[0]+(cmd==='nextUnit'?1:7))%8;
 if(cmd==='level'||cmd==='kind'){state.selected[cmd==='level'?1:2]=+arg;state.message=''}
 if(cmd==='key'&&state.input.length<12)state.input+=arg;
 if(cmd==='erase')state.input=state.input.slice(0,-1);
 if(cmd==='case')state.upper=!state.upper;
 if(cmd==='submit'){const previous=screen;submit();if(screen!==previous)return}
 render();
 (page.querySelector('[data-act="'+action+'"]')||page.querySelector('button'))?.focus({preventScroll:true});
}
page.addEventListener('click',e=>{const b=e.target.closest('button');if(b)act(b.dataset.act)});
Object.entries(titles).forEach(([id,label])=>jump.add(new Option(label,id)));
jump.onchange=()=>{state.exit=false;afterLogin='home';go(jump.value)};
document.addEventListener('keydown',e=>{
 if(e.target===jump)return;
 if(e.repeat&&e.key==='Enter'){e.preventDefault();return}
 if(e.key==='Escape'){e.preventDefault();if(screen==='quiz'){state.exit=true;go('login')}else if(screen==='login'&&state.exit){state.exit=false;screen='quiz';state.message='';render();page.querySelector('button')?.focus()}else if(screen==='done'){go('watch')}else if(screen==='watch'){go('login')}else if(screen==='login'){go('install')}else{go('home')}return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();const buttons=Array.from(page.querySelectorAll('button')),current=document.activeElement;
 if(!buttons.includes(current)){buttons[0]?.focus();return}
 const center=b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
 const [x,y]=center(current);const horizontal=['ArrowLeft','ArrowRight'].includes(e.key),sign=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
 const scored=buttons.map(b=>{const [bx,by]=center(b),dx=bx-x,dy=by-y;return [b,(horizontal?dx:dy)*sign,Math.abs(horizontal?dy:dx)]})
 .filter(([,along,across])=>along>2&&across<=along*1.5).sort((a,b)=>(a[1]+a[2]*3)-(b[1]+b[2]*3));scored[0]?.[0].focus();
});
go(Object.hasOwn(views,location.hash.slice(1))?location.hash.slice(1):'home');

"""Run from the repository root with Python Playwright and Chromium."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(has_touch=True, viewport={"width": 1024, "height": 600})
    page.route("http://localhost/", lambda route: route.fulfill(path="docs/index.html"))
    page.goto("http://localhost/")
    assert page.evaluate("""
() => {
  stopWonder();
  state.voice = state.sound = false;
  const check = (ok) => { if (!ok) throw Error("pass check " + game.index); };
  function start(r, l, list, rehearsal=false) {
    route=r; level=l; steps=true; training=!!list[0].hole;
    game={index:0,...newScore(),list,results:[],rehearsal};
    question();
  }
  function submit(s) {
    for (const k of s) enter(k);
    enter("OK");
  }
  function skip() {
    const g=game;
    enter("OK");
    check(!g.wrong.size);
    const width=g.fields.length||1;
    for(const k of ["0","0","1","0","1","2"]) {
      submit(g.fields.length ? k.padStart(width,"9") : "99"+k);
      enter("OK");
    }
    check(g.wrong.size===3&&!g.done);
    passQuestion();
    check(!g.done);
    g.passAt=0;
    passQuestion();
    passQuestion();
    enter("OK");
    check(g.passed && g.answers===g.index+1 && main.querySelector(".pass-note"));
    g.nextAt=0; enter("OK");
  }
  for(const [r,l,q] of [
    [0,4,{a:28,b:39,op:"+"}],[1,5,{a:56,b:17,op:"-"}],
    [2,1,{a:5,b:3,op:"×"}],[3,7,{a:17,b:5,op:"÷"}],
    [0,4,{a:12,b:7,op:"+",hole:"b"}],[1,3,{a:9,b:4,op:"-",hole:"a"}],
    [2,2,{a:3,b:5,op:"×",hole:"b"}],[3,2,{a:10,b:2,op:"÷",hole:"b"}]
  ]) {
    start(r,l,[q,q]); skip();
    check(!game.wrong.size && trackData().stats[l].passes===1);
  }
  const list=Array.from({length:10},(_,i)=>({a:i,b:1,op:"+"}));
  start(0,1,list,true);
  const before=JSON.stringify(state);
  for(let i=0;i<10;i++) skip();
  check(page==="result" && JSON.stringify(state)===before);
  start(0,1,list);
  const coins=state.coins;
  for(let i=1;i<=8;i++) {submit(String(i)); enter("OK");}
  const paid=state.coins;
  skip();skip();
  check(page==="result" && game.first===8 && !game.perfect && !game.streak &&
    game.combo===6 && paid===coins+22 && state.coins===paid);
  const saved=decode(JSON.stringify(state)).routes[0];
  check(saved.stats[1].passes===2 && saved.stats[1].count===10 && saved.badges[1].stars===1);
  return "OK";
}
""") == "OK"
    browser.close()

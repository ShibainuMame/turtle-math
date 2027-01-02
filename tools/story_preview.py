"""Build an isolated listening copy after standalone.py --pages."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'docs/index.html').read_text()
preview="""<script>
stopVoice();
panel("listenStories","おはなし しちょう",
  '<p>ききたい おはなしを えらんでね</p>'+
  voyages.map((v,w)=>'<h2>'+v.name+'</h2>'+v.places.map(([title],n)=>
    '<button onclick="openStory('+(departures[w]+n)+',true)">'+(n+1)+' '+title+'</button>').join("")).join(""));
</script>"""
(root.parent/'mint-stories.html').write_text(html.replace("turtleMath","mintStoryPreview09").replace("</body>",preview+"</body>"))

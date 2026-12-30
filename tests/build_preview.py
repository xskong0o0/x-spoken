"""Generate a standalone local demonstration from the separable source files."""
from pathlib import Path
import json,re,sys
root=Path(__file__).resolve().parents[1]
html=(root/"index.html").read_text()
html=re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">',lambda m:'<style>\n'+(root/m[1]).read_text()+'\n</style>',html)
catalog=json.loads((root/"content/catalog.json").read_text())
files=["content/catalog.json","content/expressions.json"]+[t["file"] for g in catalog["groups"] for t in g["topics"]]
bundle={p:json.loads((root/p).read_text()) for p in files}
embedded='<script>window.X_SPOKEN_EMBEDDED='+json.dumps(bundle,ensure_ascii=False).replace("</script","<\\/script")+';</script>\n'
html=html.replace('<script src="js/config.js"></script>',embedded+'<script src="js/config.js"></script>')
html=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+(root/m[1]).read_text().replace("</script","<\\/script")+'\n</script>',html)
# Standalone preview is intentionally local only even if deploy config is modified.
html=html.replace('enabled: true,','enabled: false,',1)
target=Path(sys.argv[1]) if len(sys.argv)>1 else root/"X_Spoken_Framework_Preview.html"
target.write_text(html)
print(target, target.stat().st_size)

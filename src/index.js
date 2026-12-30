export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const { messages } = await request.json();
        const system = { role: "system", content: "你是一个友好的中文AI助手，回答简洁实用。" };
        const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [system, ...messages.slice(-20)],
          max_tokens: 1024,
        });
        return Response.json({ reply: result.response || "" });
      } catch (e) {
        return Response.json({ error: String(e) }, { status: 500 });
      }
    }
    return new Response(HTML, { headers: { "content-type": "text/html;charset=utf-8" } });
  },
};

const HTML = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI 聊天</title>
<style>
body{font-family:system-ui,sans-serif;margin:0;background:#111;color:#eee;display:flex;flex-direction:column;height:100dvh}
#log{flex:1;overflow-y:auto;padding:16px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}
.msg{margin:10px 0;padding:10px 14px;border-radius:14px;white-space:pre-wrap;line-height:1.6;max-width:85%}
.me{background:#2563eb;margin-left:auto}
.ai{background:#262626}
form{display:flex;gap:8px;padding:12px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}
input{flex:1;padding:12px;border-radius:12px;border:1px solid #333;background:#1c1c1c;color:#eee;font-size:16px}
button{padding:12px 20px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:16px}
</style></head><body>
<div id="log"></div>
<form id="f"><input id="i" placeholder="说点什么…" autocomplete="off"><button>发送</button></form>
<script>
const log=document.getElementById('log'),form=document.getElementById('f'),input=document.getElementById('i');
const history=[];
function add(text,cls){const d=document.createElement('div');d.className='msg '+cls;d.textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
add('你好，我是跑在 Cloudflare 上的 AI，聊点什么？','ai');
form.onsubmit=async e=>{e.preventDefault();const text=input.value.trim();if(!text)return;input.value='';
add(text,'me');history.push({role:'user',content:text});
const wait=add('思考中…','ai');
try{const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:history})});
const data=await r.json();const reply=data.reply||('出错了：'+(data.error||r.status));
wait.textContent=reply;history.push({role:'assistant',content:reply});}
catch(err){wait.textContent='网络出错：'+err;}
log.scrollTop=log.scrollHeight;};
</script></body></html>`;

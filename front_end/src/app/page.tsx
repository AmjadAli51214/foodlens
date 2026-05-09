'use client'
export default function Home() {
  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --cream: #FAF7F2; --dark: #1A1208; --orange: #E8622A; --orange-light: #F5945C;
          --green: #2D5016; --green-light: #5A8A2E; --red: #C0392B; --red-light: #F9EBEA;
          --text-muted: #8A7A6A; --border: #E8E0D4;
        }
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap');
        body { font-family: 'DM Sans', sans-serif; background: var(--cream); color: var(--dark); min-height: 100vh; overflow-x: hidden; }
        body::before { content: ''; position: fixed; inset: 0; background-image: radial-gradient(circle at 20% 20%, rgba(232,98,42,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(45,80,22,0.06) 0%, transparent 50%); pointer-events: none; z-index: 0; }
        .container { max-width: 860px; margin: 0 auto; padding: 0 24px; position: relative; z-index: 1; }
        header { padding: 48px 0 24px; text-align: center; }
        .logo-badge { display: inline-flex; align-items: center; gap: 8px; background: var(--dark); color: var(--cream); font-size: 12px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; padding: 6px 16px; border-radius: 100px; margin-bottom: 20px; }
        .logo-dot { width: 6px; height: 6px; background: var(--orange); border-radius: 50%; animation: pulseDot 2s infinite; }
        @keyframes pulseDot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }
        h1 { font-family: 'Playfair Display', serif; font-size: clamp(48px,8vw,80px); font-weight: 900; line-height: 0.95; letter-spacing: -0.02em; }
        h1 span { color: var(--orange); font-style: italic; }
        .subtitle { margin-top: 16px; font-size: 16px; color: var(--text-muted); font-weight: 300; }
        .upload-section { margin: 48px 0 32px; }
        .drop-zone { border: 2px dashed var(--border); border-radius: 24px; padding: 64px 32px; text-align: center; cursor: pointer; transition: all 0.3s; background: white; position: relative; overflow: hidden; }
        .drop-zone::before { content:''; position:absolute; inset:0; background:linear-gradient(135deg,rgba(232,98,42,0.03) 0%,transparent 60%); opacity:0; transition:opacity 0.3s; }
        .drop-zone:hover,.drop-zone.drag-over { border-color:var(--orange); transform:translateY(-2px); box-shadow:0 20px 60px rgba(232,98,42,0.1); }
        .drop-zone:hover::before,.drop-zone.drag-over::before { opacity:1; }
        .upload-icon { width:64px; height:64px; background:var(--cream); border-radius:20px; display:flex; align-items:center; justify-content:center; margin:0 auto 20px; font-size:28px; border:1.5px solid var(--border); transition:all 0.3s; }
        .drop-zone:hover .upload-icon { background:var(--orange); border-color:var(--orange); transform:scale(1.05) rotate(-3deg); }
        .drop-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; margin-bottom:8px; }
        .drop-sub { font-size:14px; color:var(--text-muted); }
        .drop-sub strong { color:var(--orange); font-weight:500; }
        #fileInput { display:none; }
        .result-section { display:none; animation:fadeUp 0.5s ease forwards; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .result-card { background:white; border-radius:24px; overflow:hidden; border:1.5px solid var(--border); box-shadow:0 8px 40px rgba(26,18,8,0.06); }
        .result-grid { display:grid; grid-template-columns:1fr 1fr; }
        .image-pane { position:relative; aspect-ratio:1; overflow:hidden; background:var(--cream); }
        .image-pane img { width:100%; height:100%; object-fit:cover; transition:transform 0.6s; }
        .image-pane:hover img { transform:scale(1.04); }
        .image-label { position:absolute; top:16px; left:16px; background:rgba(26,18,8,0.7); backdrop-filter:blur(8px); color:white; font-size:11px; letter-spacing:0.1em; text-transform:uppercase; padding:5px 12px; border-radius:100px; font-weight:500; }
        .info-pane { padding:40px 36px; display:flex; flex-direction:column; justify-content:center; }
        .analyzing-state { text-align:center; }
        .spinner { width:48px; height:48px; border:3px solid var(--border); border-top-color:var(--orange); border-radius:50%; animation:spin 0.8s linear infinite; margin:0 auto 20px; }
        @keyframes spin { to{transform:rotate(360deg)} }
        .analyzing-text { font-family:'Playfair Display',serif; font-size:20px; margin-bottom:8px; }
        .analyzing-sub { font-size:13px; color:var(--text-muted); }
        .result-state { display:none; }
        .detected-label { font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:var(--orange); font-weight:500; margin-bottom:12px; }
        .food-name { font-family:'Playfair Display',serif; font-size:clamp(28px,4vw,42px); font-weight:900; line-height:1.1; margin-bottom:20px; }
        .conf-label { display:flex; justify-content:space-between; font-size:12px; color:var(--text-muted); margin-bottom:8px; }
        .conf-bar { height:6px; background:var(--border); border-radius:100px; overflow:hidden; margin-bottom:24px; }
        .conf-fill { height:100%; background:linear-gradient(90deg,var(--orange),var(--orange-light)); border-radius:100px; width:0%; transition:width 1s cubic-bezier(0.34,1.56,0.64,1); }
        .tags { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:28px; }
        .tag { font-size:12px; font-weight:500; padding:5px 14px; border-radius:100px; border:1.5px solid var(--border); color:var(--text-muted); }
        .tag.green { background:rgba(45,80,22,0.08); border-color:rgba(45,80,22,0.2); color:var(--green-light); }
        .notfood-state { display:none; text-align:center; }
        .notfood-emoji { font-size:56px; margin-bottom:16px; animation:shake 0.5s ease; }
        @keyframes shake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-8deg)} 75%{transform:rotate(8deg)} }
        .notfood-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; margin-bottom:10px; }
        .notfood-msg { font-size:14px; color:var(--text-muted); margin-bottom:8px; line-height:1.6; }
        .notfood-badge { display:inline-block; background:var(--red-light); color:var(--red); font-size:12px; font-weight:500; padding:5px 14px; border-radius:100px; margin-bottom:24px; border:1px solid rgba(192,57,43,0.2); }
        .error-state { display:none; text-align:center; padding:20px; }
        .error-icon { font-size:40px; margin-bottom:12px; }
        .error-msg { font-size:14px; color:#c0392b; }
        .try-again-btn { display:inline-flex; align-items:center; gap:8px; background:var(--dark); color:var(--cream); border:none; padding:12px 24px; border-radius:100px; font-size:14px; font-weight:500; cursor:pointer; font-family:'DM Sans',sans-serif; transition:all 0.2s; }
        .try-again-btn:hover { background:var(--orange); transform:translateY(-1px); }
        footer { text-align:center; padding:40px 0; font-size:13px; color:var(--text-muted); }
        footer span { color:var(--orange); }
        @media(max-width:600px){ .result-grid{grid-template-columns:1fr} .image-pane{aspect-ratio:16/9} .info-pane{padding:28px 24px} }
      `}</style>

      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />

      <div className="container">
        <header>
          <div className="logo-badge"><div className="logo-dot"></div>AI Powered</div>
          <h1>Food<span>Lens</span></h1>
          <p className="subtitle">Drop any food photo — AI will identify it instantly</p>
        </header>

        <div className="upload-section" id="uploadSection">
          <div className="drop-zone" id="dropZone">
            <div className="upload-icon"><span>🍽️</span></div>
            <p className="drop-title">Drop your food photo here</p>
            <p className="drop-sub">or <strong>click to browse</strong> — JPG, PNG, WEBP supported</p>
          </div>
          <input type="file" id="fileInput" accept="image/*" />
        </div>

        <div className="result-section" id="resultSection">
          <div className="result-card">
            <div className="result-grid">
              <div className="image-pane">
                <img id="previewImg" src="" alt="Preview" />
                <div className="image-label">Your Photo</div>
              </div>
              <div className="info-pane">
                <div className="analyzing-state" id="analyzingState">
                  <div className="spinner"></div>
                  <p className="analyzing-text">Analyzing your photo...</p>
                  <p className="analyzing-sub">Running AI model</p>
                </div>
                <div className="result-state" id="resultState">
                  <p className="detected-label">✦ Detected Food</p>
                  <h2 className="food-name" id="foodName">—</h2>
                  <div className="conf-label"><span>Match confidence</span><span id="confPct">—</span></div>
                  <div className="conf-bar"><div className="conf-fill" id="confFill"></div></div>
                  <div className="tags" id="tagList"></div>
                  <button className="try-again-btn" id="btnSuccess">↺ Try another photo</button>
                </div>
                <div className="notfood-state" id="notfoodState">
                  <div className="notfood-emoji">🚫</div>
                  <h3 className="notfood-title">That&apos;s not food!</h3>
                  <p className="notfood-msg">This image does not look like a food item.<br/>Please upload a clear photo of food.</p>
                  <div className="notfood-badge" id="notfoodConf">Confidence too low</div>
                  <br/>
                  <button className="try-again-btn" id="btnNotFood">↺ Upload food image</button>
                </div>
                <div className="error-state" id="errorState">
                  <div className="error-icon">⚠️</div>
                  <p className="error-msg" id="errorMsg">Something went wrong.</p>
                  <br/>
                  <button className="try-again-btn" id="btnError">↺ Try again</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer>Powered by <span>CLIP + FAISS</span> — Food-101 Dataset · 101 food categories</footer>
      </div>

      <script dangerouslySetInnerHTML={{ __html: `
        const API_URL = "http://127.0.0.1:8000/upload-image/";
        const foodTags = {
          "pizza":["Italian","Baked","Popular"],
          "burger":["American","Fast Food"],
          "hamburger":["American","Fast Food"],
          "sushi":["Japanese","Seafood"],
          "pasta":["Italian","Comfort Food"],
          "ice cream":["Dessert","Sweet"],
          "bruschetta":["Italian","Appetizer"],
          "curry":["South Asian","Spicy"],
          "default":["Food","Food-101"]
        };
        function getTags(name){
          const key=Object.keys(foodTags).find(k=>name.toLowerCase().includes(k));
          return foodTags[key]||foodTags["default"];
        }
        function resetUI(){
          document.getElementById("uploadSection").style.display="block";
          document.getElementById("resultSection").style.display="none";
          document.getElementById("fileInput").value="";
        }
        document.getElementById("btnSuccess").onclick=resetUI;
        document.getElementById("btnNotFood").onclick=resetUI;
        document.getElementById("btnError").onclick=resetUI;
        const dropZone=document.getElementById("dropZone");
        const fileInput=document.getElementById("fileInput");
        dropZone.addEventListener("click",()=>fileInput.click());
        dropZone.addEventListener("dragover",e=>{e.preventDefault();dropZone.classList.add("drag-over");});
        dropZone.addEventListener("dragleave",()=>dropZone.classList.remove("drag-over"));
        dropZone.addEventListener("drop",e=>{e.preventDefault();dropZone.classList.remove("drag-over");const f=e.dataTransfer.files[0];if(f&&f.type.startsWith("image/"))handleFile(f);});
        fileInput.addEventListener("change",()=>{if(fileInput.files[0])handleFile(fileInput.files[0]);});
        function handleFile(file){
          const reader=new FileReader();
          reader.onload=e=>{document.getElementById("previewImg").src=e.target.result;};
          reader.readAsDataURL(file);
          document.getElementById("uploadSection").style.display="none";
          document.getElementById("resultSection").style.display="block";
          document.getElementById("analyzingState").style.display="block";
          document.getElementById("resultState").style.display="none";
          document.getElementById("notfoodState").style.display="none";
          document.getElementById("errorState").style.display="none";
          const formData=new FormData();
          formData.append("file",file);
          fetch(API_URL,{method:"POST",body:formData})
            .then(r=>r.json())
            .then(data=>{
              document.getElementById("analyzingState").style.display="none";
              if(!data.food){
                document.getElementById("notfoodState").style.display="block";
                document.getElementById("notfoodConf").textContent="Only "+data.confidence+"% confidence — only upload food image 🍽️";
              } else {
                document.getElementById("resultState").style.display="block";
                document.getElementById("foodName").textContent=data.food;
                document.getElementById("confPct").textContent=data.confidence+"%";
                setTimeout(()=>{document.getElementById("confFill").style.width=data.confidence+"%";},100);
                const tags=getTags(data.food);
                document.getElementById("tagList").innerHTML=tags.map((t,i)=>'<span class="tag '+(i===0?'green':'')+'">'+t+'</span>').join("");
              }
            })
            .catch(()=>{
              document.getElementById("analyzingState").style.display="none";
              document.getElementById("errorState").style.display="block";
              document.getElementById("errorMsg").textContent="Cannot connect to API. Make sure server is running on port 8000.";
            });
        }
      `}} />
    </>
  )
}

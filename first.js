function starfield(canvas, count, maxSize){
      const ctx = canvas.getContext('2d');
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      function resize(){
        canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; draw();
      }
      function draw(){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        for(let i=0;i<count;i++){
          const x = Math.random()*canvas.width; const y = Math.random()*canvas.height;
          const r = Math.random()*maxSize * dpr; const alpha = .35 + Math.random()*.65;
          ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = `rgba(255,255,255,${alpha})`; ctx.fill();
        }
      }
      resize(); addEventListener('resize', resize);
    }
    starfield(document.getElementById('stars'), 200, 1.2);
    starfield(document.getElementById('twinkles'), 80, 1.8);

    // --- util helpers ---
    const clamp = (n, a, b) => Math.min(Math.max(n, a), b);

    function getZodiac(day, month){
      // month: 1-12
      const signs = [
        {name:'Capricorn', emoji:'🐐', from:[12,22], to:[1,19]},
        {name:'Aquarius', emoji:'🏺', from:[1,20], to:[2,18]},
        {name:'Pisces', emoji:'🐟', from:[2,19], to:[3,20]},
        {name:'Aries', emoji:'🐏', from:[3,21], to:[4,19]},
        {name:'Taurus', emoji:'🐂', from:[4,20], to:[5,20]},
        {name:'Gemini', emoji:'👯', from:[5,21], to:[6,20]},
        {name:'Cancer', emoji:'🦀', from:[6,21], to:[7,22]},
        {name:'Leo', emoji:'🦁', from:[7,23], to:[8,22]},
        {name:'Virgo', emoji:'🌾', from:[8,23], to:[9,22]},
        {name:'Libra', emoji:'⚖️', from:[9,23], to:[10,22]},
        {name:'Scorpio', emoji:'🦂', from:[10,23], to:[11,21]},
        {name:'Sagittarius', emoji:'🏹', from:[11,22], to:[12,21]}
      ];

      function inRange(m,d, fM,fD, tM,tD){
        const f = new Date(2000, fM-1, fD).getTime();
        const t = new Date(tM < fM ? 2001 : 2000, tM-1, tD).getTime();
        const x = new Date(m < fM ? 2001 : 2000, m-1, d).getTime();
        return x>=f && x<=t;
      }
      for(const s of signs){
        if(inRange(month, day, s.from[0], s.from[1], s.to[0], s.to[1])) return s;
      }
      return signs[0];
    }

    function reduceToDigit(n){
      // Master numbers 11 and 22 preserved
      const preserve = (x) => x===11 || x===22;
      let x = n;
      while(x>9 && !preserve(x)){
        x = x.toString().split('').reduce((a,b)=>a+Number(b),0);
      }
      return x;
    }

    function lifePath(day, month, year){
      const sum = day + month + year.toString().split('').reduce((a,b)=>a+Number(b),0);
      return reduceToDigit(sum);
    }

    function nameNumber(first, last){
      const map = c=>{ const n = c.toUpperCase().charCodeAt(0)-64; return n>=1&&n<=26?n:0 };
      const total = (first+last).split('').reduce((a,c)=>a+map(c),0);
      return reduceToDigit(total);
    }

    const lifeTraits = {
      1:"Leader • bold ideas • independent streak",
      2:"Peacemaker • sensitive • great collaborator",
      3:"Creative spark • storyteller • social charm",
      4:"Builder • dependable • structure & discipline",
      5:"Adventurous • curious mind • loves change",
      6:"Caretaker • loyal • heart-first decisions",
      7:"Analytical • introspective • seeker of truth",
      8:"Ambitious • results-driven • magnetic presence",
      9:"Humanitarian • compassionate • big-picture",
      11:"Visionary • intuitive • inspired messenger",
      22:"Master builder • practical visionary • legacy-focused"
    };

    const signLines = {
      Aries:"Your energy moves first and asks questions later. Channel that fire into a mission today.",
      Taurus:"Comfort connoisseur with undefeatable patience. Your consistency is your superpower.",
      Gemini:"Curious twin-flame. Conversation is your playground—ideas spark everywhere.",
      Cancer:"Soft shell, golden heart. Home, kin, and memory power your decisions.",
      Leo:"Spotlight suits you. Generosity and pride light the room—use them to inspire.",
      Virgo:"Precision artist. Order brings peace; your craft thrives in the details.",
      Libra:"Harmony hunter. You weigh every side and choose beauty with balance.",
      Scorpio:"Depth diver. You read the hidden currents and transform what you touch.",
      Sagittarius:"Wild archer. Truth, travel, and big laughter fuel your path.",
      Capricorn:"Quiet climber. Strategy plus stamina equals inevitable wins.",
      Aquarius:"Original oracle. You redesign the rules and protect the future.",
      Pisces:"Dream alchemist. Empathy paints worlds only you can see."
    };

    function auraByInitials(first, last){
      const seed = (first+last).toLowerCase().split('').reduce((a,c)=>a + c.charCodeAt(0), 0);
      const auras = [
        {name:'Solar Gold', cue:'confidence & warmth'},
        {name:'Ocean Blue', cue:'calm focus & flow'},
        {name:'Forest Green', cue:'growth & harmony'},
        {name:'Amethyst Violet', cue:'intuition & imagination'},
        {name:'Crimson Rose', cue:'passion & courage'},
        {name:'Pearl White', cue:'clarity & fresh starts'}
      ];
      return auras[ seed % auras.length ];
    }

    function validate(first,last,day,month,year){
      const note = document.getElementById('note');
      const show = (msg, color='var(--warn)')=>{ note.style.display='block'; note.style.color=color; note.textContent=msg };
      if(!first || !last) { show('Please enter both first name and surname.'); return false }
      if(!day || !month || !year){ show('Please complete your date of birth.'); return false }
      day = Number(day); month = Number(month); year = Number(year);
      if(!(day>=1&&day<=31) || !(month>=1&&month<=12) || !(year>=1900&&year<=2100)) { show('DOB seems invalid. Double-check day/month/year.'); return false }
      // quick date validity (accounts for month lengths & leap years)
      const dt = new Date(year, month-1, day);
      if(dt.getFullYear()!=year || dt.getMonth()!=month-1 || dt.getDate()!=day) { show('That date doesn\'t exist.'); return false }
      note.style.display='none';
      return true;
    }

    document.getElementById('reveal').addEventListener('click', () => {
      const first = document.getElementById('first').value.trim();
      const last = document.getElementById('last').value.trim();
      const day = document.getElementById('day').value.trim();
      const month = document.getElementById('month').value.trim();
      const year = document.getElementById('year').value.trim();

      if(!validate(first,last,day,month,year)) return;

      const d = Number(day), m = Number(month), y = Number(year);
      const sign = getZodiac(d,m);
      const lp = lifePath(d,m,y);
      const nn = nameNumber(first,last);
      const aura = auraByInitials(first,last);

      // Update side banner
      document.getElementById('side-emoji').textContent = sign.emoji;
      document.getElementById('side-pill').textContent = `${sign.name} vibes`;

      // Render results
      const hello = cap(first) + ' ' + cap(last);
      document.getElementById('hello-name').textContent = hello;
      document.getElementById('zodiac').textContent = `${sign.name} ${sign.emoji} — ${signLines[sign.name]}`;
      document.getElementById('life').textContent = `${lp} — ${lifeTraits[lp]}`;
      document.getElementById('namevibe').textContent = `Name number ${nn}. Aura: ${aura.name} (${aura.cue}).`;

      // A short bespoke synopsis
      const synopsis = `${cap(first)}, your ${sign.name.toLowerCase()} nature mixed with a life path ${lp} shows ${lowerFirst(lifeTraits[lp]).replace('•', '—').split('•')[0].trim()}. With a ${aura.name.toLowerCase()} aura, expect ${aura.cue} to guide your week.`;
      document.getElementById('synopsis').textContent = synopsis;

      const res = document.getElementById('result');
      res.classList.add('show');
      res.scrollIntoView({behavior:'smooth', block:'start'});
    });

    function cap(s){ return s? s.charAt(0).toUpperCase()+s.slice(1).toLowerCase():'' }
    function lowerFirst(s){ return s? s.charAt(0).toLowerCase()+s.slice(1):'' }
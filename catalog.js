// Static GitHub Pages client. Only the catalog page requests the data file.
// All text from the game passes through textContent. No scripts or HTML in data.
(() => {
  const root = document.getElementById('vx-app');
  if (!root) return;
  const lang = document.documentElement.lang.split('-')[0];
  const locale = document.documentElement.lang;
  const words = {
    en: [
      'Items|Materials|Recipes|World|Story|Chronicle|Projects',
      'Search by name or ingredient|All eras|All groups|Previous|Next|Close|Back|Loading catalog…|Reload|No results|Clear|Entries|Maximum stack|Ingredients|Output|Station|Personal Chrono|Machine Chrono|Automation technician|Produced by|Used in|After|Base cycle|Order|Trap|Fishing|Personal|Automatic|Story contains spoilers. 139 objectives include two alternative routes. You follow 135 in one playthrough.|More|Item|All stations|All methods|Era|Automatic station|Recipe',
      'Creatures|Plants|Survival and world|Buildings and stations|Resources|Tools and items|Materials'
    ],
    de: [
      'Gegenstände|Materialien|Rezepte|Welt|Story|Chronik|Projekte',
      'Name oder Zutat suchen|Alle Eras|Alle Gruppen|Zurück|Weiter|Schliessen|Zurück|Katalog lädt…|Neu laden|Keine Treffer|Zurücksetzen|Einträge|Stapelgrenze|Zutaten|Ausgabe|Station|Persönlicher Chrono|Maschinen-Chrono|Automatisierungstechniker|Herstellung|Verwendung|Nach|Grundzyklus|Reihenfolge|Falle|Angel|Persönlich|Automatisch|Achtung, Spoiler. Die 139 Ziele enthalten zwei alternative Wege. In einem Durchlauf folgst du 135 Zielen.|Mehr|Gegenstand|Alle Stationen|Alle Verfahren|Era|Automatische Station|Rezept',
      'Tiere|Pflanzen|Überleben und Welt|Gebäude und Stationen|Rohstoffe|Werkzeuge und Gegenstände|Materialien'
    ],
    fr: [
      'Objets|Matériaux|Recettes|Monde|Scénario|Chronique|Projets',
      'Nom ou ingrédient|Toutes les ères|Toutes les catégories|Précédent|Suivant|Fermer|Retour|Chargement…|Recharger|Aucun résultat|Réinitialiser|Entrées|Pile maximale|Ingrédients|Production|Poste|Chrono personnel|Chrono de machine|Technicien en automatisation|Fabrication|Utilisation|Après|Cycle de base|Ordre|Piège|Pêche|Personnel|Automatique|Attention, révélations. Les 139 objectifs incluent deux voies possibles. Une partie en suit 135.|Plus|Objet|Tous les postes|Toutes les méthodes|Ère|Poste automatique|Recette',
      'Créatures|Plantes|Survie et monde|Bâtiments et postes|Ressources|Outils et objets|Matériaux'
    ],
    es: [
      'Objetos|Materiales|Recetas|Mundo|Historia|Crónica|Proyectos',
      'Buscar nombre o ingrediente|Todas las eras|Todos los grupos|Anterior|Siguiente|Cerrar|Volver|Cargando…|Recargar|Sin resultados|Restablecer|Entradas|Pila máxima|Ingredientes|Resultado|Estación|Chrono personal|Chrono de máquina|Técnico de automatización|Fabricación|Usos|Después de|Ciclo base|Orden|Trampa|Pesca|Personal|Automático|Contiene detalles de la historia. Los 139 objetivos incluyen dos rutas alternativas. En cada partida sigues 135.|Más|Objeto|Todas las estaciones|Todos los métodos|Era|Estación automática|Receta',
      'Criaturas|Plantas|Supervivencia y mundo|Edificios y estaciones|Recursos|Herramientas y objetos|Materiales'
    ],
    pt: [
      'Itens|Materiais|Receitas|Mundo|História|Crônica|Projetos',
      'Buscar por nome ou ingrediente|Todas as eras|Todos os grupos|Anterior|Próxima|Fechar|Voltar|Carregando…|Recarregar|Sem resultados|Limpar|Entradas|Pilha máxima|Ingredientes|Resultado|Estação|Chrono pessoal|Chrono de máquina|Técnico em automação|Produção|Usos|Após|Ciclo básico|Ordem|Armadilha|Pesca|Pessoal|Automático|Contém detalhes da história. Os 139 objetivos incluem duas rotas alternativas. Cada partida tem 135 objetivos.|Mais|Item|Todas as estações|Todos os métodos|Era|Estação automática|Receita',
      'Criaturas|Plantas|Sobrevivência e mundo|Construções e estações|Recursos|Ferramentas e itens|Materiais'
    ],
  };
  const [labels, t, groups] = (words[lang] || words.en).map(line => line.split('|'));
  const groupKeys = ['Creatures','Flora','SurvivalAndWorld','StructuresAndStations','Resources','ToolsAndItems','Materials'];
  const sections = ['items','materials','recipes','entries','quests','chronicles','projects'];
  const home = '/assets/catalog/';
  const tr = x => typeof x === 'string' ? x : x?.[lang] || x?.en || x?.de || '';
  const norm = x => x.toLocaleLowerCase(locale).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const num = n => Number(n).toLocaleString(locale);
  const node = (tag, cls, value) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (value != null) e.textContent = value;
    return e;
  };
  function button(label, fn, cls) {
    const e = node('button', cls, label);
    e.type = 'button';
    e.addEventListener('click', fn);
    return e;
  }
  function icon(row, large = false) {
    const src = large ? row.portrait || row.icon : row.icon || row.portrait;
    if (!/^icons\/[a-f0-9]+\.png$/.test(src)) return null;
    const img = node('img', large ? 'vx-large' : '');
    img.alt = '';
    if (!large) img.loading = 'lazy';
    img.src = home + src;
    return img;
  }
  function start(data) {
    if (data.schema !== 1 || !sections.every(k => data[k]?.length === data.counts[k])) throw Error('Catalog schema');
    const byId = new Map(), used = new Map(), made = new Map();
    for (const key of sections) for (const row of data[key]) {
      row.section = key;
      byId.set(row.id,row);
    }
    const getName = id => tr(byId.get(id)?.name) || id;
    const station = r => tr(r.stationName) || r.station;
    const cat = row => groups[groupKeys.indexOf(row.category)] || '';
    const method = r => r.machine ? (tr(r.machineName) || r.machine) : '';
    const recipeTag = r => [station(r), r.inputs.slice(0,2).map(x=>getName(x.id)).join(' + ')].filter(Boolean).join(' · ');
    for (const r of data.recipes) {
      for (const [set, parts] of [[made,r.outputs],[used,r.inputs]]) for (const id of new Set(parts.map(p=>p.id))) {
        if (!set.has(id)) set.set(id, []);
        set.get(id).push(r);
      }
    }
    const searchText = r => r.search ||= norm([tr(r.name),r.name.en,cat(r),station(r),tr(r.machineStationName),
      tr(r.personalName),method(r), ...(r.inputs || []).map(p=>getName(p.id)), ...(r.outputs || []).map(p=>getName(p.id))].join(' '));
    const title = key => labels[sections.indexOf(key)];
    const list = node('div','vx-list'), query = node('div','vx-query');
    const total = node('p','vx-total'), pages = node('div','vx-pages'), tabs = node('div','vx-tabs');
    const warning = node('p','vx-warning',t[28]);
    total.setAttribute('role','status');
    total.tabIndex = -1;
    const search = node('input');
    search.type='search';
    search.placeholder=t[0];
    search.setAttribute('aria-label',t[0]);
    const chooser = (name,options) => {
      const control = node('select');
      control.setAttribute('aria-label',name);
      control.add(new Option(name,''));
      for(const [key,value] of options) control.add(new Option(value,key));
      control.addEventListener('change', first);
      return control;
    };
    const era = chooser(t[1],Array.from({length:8},(_,i)=>[i+1,t[33]+' '+(i+1)]));
    const group = chooser(t[2],[]), stations = chooser(t[31],[]), mode = chooser(t[32],[['p',t[26]],['m',t[27]]]);
    const reset = button(t[10],()=>{search.value=era.value=group.value=stations.value=mode.value='';first()});
    query.append(search,era,group,stations,mode,reset);
    const dialog = node('dialog','vx-dialog');
    dialog.setAttribute('aria-labelledby','vx-name');
    const size = 24;
    let key = 'items', page = 0, chain = [];
    const params = () => new URLSearchParams(location.hash.split('?')[1]);
    function setUrl() {
      const p = new URLSearchParams({view:key});
      for (const [k,value] of Object.entries({q:search.value,era:era.value,group:group.value,station:stations.value,mode:mode.value,page:page?page+1:'',id:chain.at(-1)?.id})) {
        if(value) p.set(k,value);
      }
      history.replaceState(null,'','#catalog?'+p);
    }
    function first(){page=0;draw()}
    function select(next) {
      key=next;
      for(const b of tabs.children) b.setAttribute('aria-pressed',b.dataset.key===key);
      warning.hidden=key!=='quests';
      group.hidden=!['items','entries'].includes(key);
      group.options.length=1;
      groupKeys.forEach((v,i)=>{if(data[key].some(r=>r.category===v))group.add(new Option(groups[i],v))});
      stations.hidden=mode.hidden=key!=='recipes';
      stations.value=mode.value='';
      page=0;
    }
    for(const key of sections) {
      const b=button(title(key),()=>{select(key);search.value=era.value='';draw()});
      b.dataset.key=key;
      tabs.append(b);
    }
    const names = Array.from(new Set(data.recipes.flatMap(r=>[station(r),tr(r.machineStationName)]).filter(Boolean)));
    for(const name of names.sort((a,b)=>a.localeCompare(b,locale))) stations.add(new Option(name,name));
    search.maxLength=96;
    search.addEventListener('input',first);
    function change(delta){page+=delta;draw();total.focus({preventScroll:true});total.scrollIntoView({block:'start'})}
    function draw(update=true) {
      const terms=norm(search.value.trim()).split(/\s+/).filter(Boolean);
      const rows=data[key].filter(r=>
        (!era.value || r.era===+era.value) && (!group.value || r.category===group.value) &&
        (!stations.value || station(r)===stations.value || tr(r.machineStationName)===stations.value) &&
        (!mode.value || (mode.value==='p' ? r.personal : r.machine)) &&
        terms.every(word=>searchText(r).includes(word)));
      const last=Math.max(0,Math.ceil(rows.length/size)-1);
      page=Math.max(0,Math.min(page,last));
      total.textContent=rows.length ? t[11]+' · '+num(rows.length)+' / '+num(data[key].length) : t[9];
      list.replaceChildren();
      for (const row of rows.slice(page*size,(page+1)*size)) {
        const b=button('',()=>show(row),'vx-tile'), img=icon(row);
        if(img)b.append(img);
        const text=node('span');
        text.append(node('small','',[t[33]+' '+row.era,cat(row)].filter(Boolean).join(' · ')),node('strong','',tr(row.name)));
        if(row.inputs)text.append(node('em','',recipeTag(row)));
        b.append(text);
        list.append(b);
      }
      pages.replaceChildren();
      if(last>0) {
        const prev=button(t[3],()=>change(-1)), next=button(t[4],()=>change(1));
        prev.disabled=!page;next.disabled=page===last;
        pages.append(prev,node('span','',(page+1)+' / '+(last+1)),next);
      }
      if(update)setUrl();
    }
    function show(r,back=false) {
      if(!back)chain.push(r);
      const bar=node('div','vx-bar'), body=node('div','vx-body');
      const close=button('×',()=>dialog.close(),'vx-close');
      close.setAttribute('aria-label',t[5]);
      if(chain.length>1)bar.append(button('← '+t[6],()=>{chain.pop();show(chain.at(-1),true)},'vx-go'));
      bar.append(node('b','',title(r.section)+' · '+t[33]+' '+r.era),close);
      const img=icon(r,true);
      if(img)body.append(img);
      const heading=node('h3','',tr(r.name));
      heading.id='vx-name';body.append(heading);
      function field(label,value) {
        if(value==null || value==='')return;
        const pair=node('dl','vx-ref');
        pair.append(node('dt','',label),node('dd','',value));body.append(pair);
      }
      function link(id,prefix='') {
        const other=byId.get(id);
        if(!other){body.append(node('p','',prefix+id));return}
        const label=prefix+tr(other.name)+(other.inputs?' · '+station(other):'');
        const b=button('',()=>show(other),'vx-go'), img=icon(other);
        if(img)b.append(img);
        b.append(node('span','',label));body.append(b);
      }
      const section=label=>body.append(node('h4','',label));
      if(r.stack!=null)field(t[12],num(r.stack));
      if(r.inputs) {
        field(t[15],station(r)); field(t[16],tr(r.personalName)||r.personal);
        if(r.machine) {
          field(t[17],t[18]+' + '+method(r));
          field(t[34],tr(r.machineStationName));
          if(r.seconds!=null) {
            const extras=(r.cost||'').split(' + ').filter(v=>!r.inputs.some(part=>
              part.qty+' '+part.unit===v || (part.id==='core.material.water' && part.qty+' V H2O'===v)));
            field(t[22],[num(r.seconds)+' s',...extras].filter(Boolean).join(' · '));
          }
        }
        for(const [label,parts] of [[t[13],r.inputs],[t[14],r.outputs]]) {
          section(label);
          for(const it of parts) {
            const unit = it.unit === 'x' ? ' × ' : it.unit === it.id ? ' ' : ' '+it.unit+' ';
            link(it.id, num(it.qty)+unit);
          }
        }
        const stations=[...new Set([r.stationId,r.machineStationId].filter(id=>byId.has(id)))];
        if(stations.length){section(t[15]);stations.forEach(id=>link(id))}
      }
      if(r.branch)field(t[23],r.branch==='trap'?t[24]:t[25]);
      if(r.xp!=null)field(lang==='de'?'EP':'XP',num(r.xp));
      if(r.description)body.append(node('p','',tr(r.description)));
      if(r.after){section(t[21]);link(r.after)}
      if(r.related){section(t[30]);link(r.related)}
      for(const [type, index] of [[t[19],made],[t[20],used]]) {
        const matches=index.get(r.id);
        if(!matches)continue;
        section(type+' · '+matches.length);
        let shown=0;
        const more=button(t[29]+' ↓',append,'vx-go');
        function append() {
          more.remove();
          for(const row of matches.slice(shown,shown+10))link(row.id);
          shown+=10;
          if(shown<matches.length)body.append(more);
        }
        append();
      }
      dialog.replaceChildren(bar,body);
      if(!dialog.open)dialog.showModal();
      close.focus({preventScroll:true}); dialog.scrollTop=0;
      setUrl();
    }
    dialog.addEventListener('close',()=>{if(dialog.open)return;chain=[];if(location.hash.startsWith('#catalog?'))setUrl()});
    dialog.addEventListener('click',ev=>{
      if(ev.target!==dialog)return;
      const b=dialog.getBoundingClientRect();
      if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close();
    });
    root.replaceChildren(tabs,query,warning,total,list,pages,dialog);
    function restore() {
      const p=params();
      chain=[];
      if(dialog.open)dialog.close();
      select(sections.includes(p.get('view'))?p.get('view'):'items');
      search.value=(p.get('q')||'').slice(0,96);
      for(const [control,k] of [[era,'era'],[group,'group'],[stations,'station'],[mode,'mode']]){
        const v=p.get(k);
        control.value=Array.from(control.options).some(o=>o.value===v)?v:'';
      }
      page=Math.max(0,Number.parseInt(p.get('page'),10)-1||0);
      draw(false);
      if (location.hash.startsWith('#catalog?')) {
        document.getElementById('catalog').scrollIntoView({behavior:'instant'});
        if(byId.has(p.get('id')))show(byId.get(p.get('id')));
      }
    }
    restore();
    window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#catalog'))restore()});
  }
  async function load() {
    root.replaceChildren(node('p','',t[7]));
    try {
      const result=await fetch(home+'catalog.json');
      if(!result.ok)throw Error(result.status);
      start(await result.json());
    } catch (error) {
      console.error(error);
      root.replaceChildren(button(t[8]+' ↻',load,'vx-go'));
    }
  }
  load();
})();

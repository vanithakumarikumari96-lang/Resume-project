(function () {
  'use strict';

  var KEY = 'resumeDraft_v1';
  var root = document.getElementById('resume');
  var statusEl = document.getElementById('status');
  var data = null;
  var editing = false;

  /* Built-in copy so the page still works when opened via file:// (fetch of resume.json is blocked there). */
  var FALLBACK = {"basics":{"name":"Sakthi Shree S","location":"Batlagundu, Dindigul","phone":"6383010283","email":"vanithakumarikumari96@gmail.com"},"objective":"I'm a passionate and curious Computer Science Engineering student with a strong interest in software development. I'm eager to explore real-world projects and apply what I've learned so far. I'm always open to learning new technologies and working on challenging tasks that help me grow in this field.","education":[{"institution":"Kathir College of Engineering","degree":"Bachelor Degree – B.E. Computer Science and Engineering","date":"2024 – 2028","location":"Coimbatore"},{"institution":"N.S.V.V Matriculation Higher Secondary School","degree":"HSC – State Board","date":"2023","location":"Pattiveeranpatti"},{"institution":"Victory Matriculation School","degree":"SSLC – State Board","date":"2021","location":"Periyakulam"}],"projects":[{"title":"College Event Poster Design","stack":"Canva","status":"","date":"","points":["Created digital posters for college cultural and technical events using Canva, focusing on clear layout and visual appeal."]},{"title":"Library Management System","stack":"Canva","status":"","date":"","points":["Python developed a software solution for data processing and user interface management."]}],"internship":[],"skills":[{"label":"Programming Languages","value":"C++, Java, Python"},{"label":"Soft Skills","value":"Management skills, Team work, Problem solving, Communication skills"},{"label":"Languages Known","value":"Tamil, English, Hindi"}],"certifications":["MERN Stack workshop","Introduction to AI – SkillBuild","Python for Beginners – Coursera"],"activities":["Member of coding club","Hackathon"]};

  /* ---------- helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function normalize(d) {
    d = d || {};
    d.basics = d.basics || {};
    ['name', 'location', 'phone', 'email'].forEach(function (k) { d.basics[k] = d.basics[k] || ''; });
    d.objective = d.objective || '';
    ['education', 'projects', 'internship', 'skills', 'certifications', 'activities'].forEach(function (k) {
      if (!Array.isArray(d[k])) d[k] = [];
    });
    d.projects.forEach(function (p) { if (!Array.isArray(p.points)) p.points = []; });
    d.internship.forEach(function (p) { if (!Array.isArray(p.points)) p.points = []; });
    return d;
  }

  function setPath(path, val) {
    var o = data;
    for (var i = 0; i < path.length - 1; i++) o = o[path[i]];
    o[path[path.length - 1]] = val;
  }

  var saveTimer;
  function flash(msg) {
    statusEl.textContent = msg;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { statusEl.textContent = ''; }, 2000);
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); flash('Saved in browser'); } catch (e) { /* ignore */ }
  }

  /* editable element bound to a path in `data` */
  function el(tag, cls, text, path, ph) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    e.textContent = text || '';
    if (path) {
      e.setAttribute('data-edit', '1');
      if (ph) e.setAttribute('data-ph', ph);
      e.addEventListener('input', function () { setPath(path, e.textContent); persist(); });
      e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') ev.preventDefault(); });
      e.addEventListener('paste', function (ev) {
        if (!editing) return;
        ev.preventDefault();
        var t = (ev.clipboardData || window.clipboardData).getData('text').replace(/\s*\n\s*/g, ' ');
        document.execCommand('insertText', false, t);
      });
    }
    return e;
  }

  function ctl(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ctl no-print ' + cls;
    b.textContent = label;
    b.addEventListener('click', function () { fn(); persist(); render(); });
    return b;
  }

  function div(cls) { var d = document.createElement('div'); if (cls) d.className = cls; return d; }

  function section(title, id) {
    var s = document.createElement('section');
    s.className = 'sec'; s.id = id;
    var h = document.createElement('h2'); h.textContent = title;
    s.appendChild(h);
    return s;
  }

  function bullets(list, basePath, tag, cls) {
    var ul = document.createElement('ul');
    if (cls) ul.className = cls;
    list.forEach(function (txt, i) {
      var li = document.createElement('li');
      var path = basePath.concat([i]);
      li.appendChild(el('span', '', txt, path, 'Type here'));
      li.appendChild(ctl('×', 'rm', function () { list.splice(i, 1); }));
      ul.appendChild(li);
    });
    return ul;
  }

  /* ---------- render ---------- */
  function render() {
    root.innerHTML = '';
    var b = data.basics;

    /* header */
    root.appendChild(el('h1', '', b.name, ['basics', 'name'], 'Your name'));
    root.appendChild(el('div', 'subline', b.location, ['basics', 'location'], 'City, State'));

    var contact = div('contact');
    function ico(ch) { var s = document.createElement('span'); s.className = 'ico'; s.textContent = ch; return s; }
    function sepEl() { var s = document.createElement('span'); s.className = 'sep'; s.textContent = '|'; return s; }
    contact.appendChild(ico('\u260E'));
    contact.appendChild(el('span', '', b.phone, ['basics', 'phone'], 'Phone'));
    contact.appendChild(sepEl());
    contact.appendChild(ico('\u2709'));
    contact.appendChild(el('span', '', b.email, ['basics', 'email'], 'Email'));
    root.appendChild(contact);

    /* Career Objective */
    var sObj = section('Career Objective', 'objective');
    var p = el('p', 'objective', data.objective, ['objective'], 'Career objective');
    p.addEventListener('keydown', function () {});
    sObj.appendChild(p);
    root.appendChild(sObj);

    /* Education */
    var sEdu = section('Education', 'education');
    data.education.forEach(function (e, i) {
      var row = div('entry');
      row.appendChild(el('div', 'l1 b', e.institution, ['education', i, 'institution'], 'Institution'));
      row.appendChild(el('div', 'r1 b', e.date, ['education', i, 'date'], 'Date'));
      row.appendChild(el('div', 'l2 i', e.degree, ['education', i, 'degree'], 'Degree / Board'));
      row.appendChild(el('div', 'r2 i', e.location, ['education', i, 'location'], 'Location'));
      row.appendChild(ctl('×', 'rm', function () { data.education.splice(i, 1); }));
      sEdu.appendChild(row);
    });
    sEdu.appendChild(ctl('+ Add education', 'add', function () {
      data.education.push({ institution: '', degree: '', date: '', location: '' });
    }));
    root.appendChild(sEdu);

    /* Projects */
    var sPro = section('Projects', 'projects');
    data.projects.forEach(function (pr, i) {
      var row = div('entry');
      var left = div('l1 b');
      left.appendChild(el('span', '', pr.title, ['projects', i, 'title'], 'Project name'));
      left.appendChild(el('span', 'stack', pr.stack, ['projects', i, 'stack'], 'Technology stack'));
      left.appendChild(document.createTextNode(' '));
      left.appendChild(el('span', 'status opt', pr.status, ['projects', i, 'status'], 'Status (e.g. In Progress)'));
      row.appendChild(left);
      row.appendChild(el('div', 'r1 b', pr.date, ['projects', i, 'date'], 'Date'));
      var ul = bullets(pr.points, ['projects', i, 'points']);
      ul.appendChild(Object.assign(ctl('+ bullet', 'add', function () { pr.points.push(''); }), {}));
      row.appendChild(ul);
      row.appendChild(ctl('×', 'rm', function () { data.projects.splice(i, 1); }));
      sPro.appendChild(row);
    });
    sPro.appendChild(ctl('+ Add project', 'add', function () {
      data.projects.push({ title: '', stack: '', status: '', date: '', points: [''] });
    }));
    root.appendChild(sPro);

    /* Internship */
    var sInt = section('Internship', 'internship');
    if (!data.internship.length) {
      sInt.classList.add('empty');
      var hint = div('hint no-print');
      hint.textContent = 'No internship details in the source resume. Enable editing to add one.';
      sInt.appendChild(hint);
    }
    data.internship.forEach(function (it, i) {
      var row = div('entry');
      row.appendChild(el('div', 'l1 b', it.company, ['internship', i, 'company'], 'Company'));
      row.appendChild(el('div', 'r1 b', it.date, ['internship', i, 'date'], 'Date'));
      row.appendChild(el('div', 'l2 i', it.role, ['internship', i, 'role'], 'Role'));
      row.appendChild(el('div', 'r2 i', it.location, ['internship', i, 'location'], 'Location'));
      var ul = bullets(it.points, ['internship', i, 'points']);
      ul.appendChild(ctl('+ bullet', 'add', function () { it.points.push(''); }));
      row.appendChild(ul);
      row.appendChild(ctl('×', 'rm', function () { data.internship.splice(i, 1); }));
      sInt.appendChild(row);
    });
    sInt.appendChild(ctl('+ Add internship', 'add', function () {
      data.internship.push({ company: '', role: '', date: '', location: '', points: [''] });
    }));
    root.appendChild(sInt);

    /* Technical Skills */
    var sSk = section('Technical Skills', 'skills');
    data.skills.forEach(function (s, i) {
      var line = div('skill');
      line.appendChild(el('span', 'b', s.label, ['skills', i, 'label'], 'Label'));
      line.appendChild(document.createTextNode(': '));
      line.appendChild(el('span', '', s.value, ['skills', i, 'value'], 'Values'));
      line.appendChild(ctl('×', 'rm', function () { data.skills.splice(i, 1); }));
      sSk.appendChild(line);
    });
    sSk.appendChild(ctl('+ Add skill line', 'add', function () { data.skills.push({ label: '', value: '' }); }));
    root.appendChild(sSk);

    /* Achievements and Co-curricular Activities */
    var sAct = section('Achievements and Co-curricular Activities', 'activities');
    sAct.appendChild(bullets(data.activities, ['activities'], 'li', 'plain'));
    sAct.appendChild(ctl('+ Add activity', 'add', function () { data.activities.push(''); }));
    root.appendChild(sAct);

    /* Certifications */
    var sCert = section('Certifications', 'certifications');
    sCert.appendChild(bullets(data.certifications, ['certifications'], 'li', 'cols'));
    sCert.appendChild(ctl('+ Add certification', 'add', function () { data.certifications.push(''); }));
    root.appendChild(sCert);

    applyEditable();
  }

  function applyEditable() {
    document.body.classList.toggle('editing', editing);
    var nodes = root.querySelectorAll('[data-edit]');
    for (var i = 0; i < nodes.length; i++) {
      if (editing) nodes[i].setAttribute('contenteditable', 'true');
      else nodes[i].removeAttribute('contenteditable');
    }
    document.getElementById('btnEdit').textContent = editing ? '✔ Done Editing' : '✏️ Enable Editing';
  }

  /* ---------- toolbar ---------- */
  document.getElementById('btnEdit').addEventListener('click', function () {
    editing = !editing; applyEditable();
  });

  document.getElementById('btnPrint').addEventListener('click', function () {
    var was = editing;
    if (was) { editing = false; applyEditable(); }
    window.print();
    if (was) { editing = true; applyEditable(); }
  });

  document.getElementById('btnJson').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'resume.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    flash('resume.json downloaded');
  });

  document.getElementById('fileJson').addEventListener('change', function (ev) {
    var f = ev.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try { data = normalize(JSON.parse(r.result)); persist(); render(); flash('JSON loaded'); }
      catch (e) { alert('That file is not valid resume JSON.'); }
    };
    r.readAsText(f);
    ev.target.value = '';
  });

  document.getElementById('btnReset').addEventListener('click', function () {
    if (!confirm('Discard browser edits and reload resume.json?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    init(true);
  });

  /* ---------- start ---------- */
  function init(ignoreDraft) {
    fetch('resume.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .catch(function () { return clone(FALLBACK); })
      .then(function (d) {
        if (!ignoreDraft) {
          try { var s = localStorage.getItem(KEY); if (s) d = JSON.parse(s); } catch (e) {}
        }
        data = normalize(d);
        render();
      });
  }
  init(false);
})();

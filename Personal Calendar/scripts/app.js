const KEY='daybook-organiser-v1';const colors=['#d58b55','#6992b7','#8c78b2','#5b9a7b','#c47e9a','#9b9160'];const cats={'Medical/dental appointments':'🩺','Social events':'🎉','Lessons/weekly activities':'🎨','Errands':'🛒','Reminders':'🔔','Childcare/school events':'🎒','Holidays/Travel':'🌴','Birthdays':'🎂'};
let data=load(),activeView={work:'week',personal:'week'},anchor=new Date(),selectedPeople=data.people.map(p=>p.id),editing=null;
function load(){try{let d=JSON.parse(localStorage.getItem(KEY));if(d)return d}catch(e){}return {people:[{id:'p1',name:'You',color:colors[0]},{id:'p2',name:'Partner',color:colors[1]}],shifts:[],events:[],notes:{}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()};function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}function from(s){let [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}function addDays(d,n){let x=new Date(d);x.setDate(x.getDate()+n);return x}function fmt(d,opt={weekday:'short',day:'numeric',month:'short'}){return d.toLocaleDateString('en-AU',opt)}function today(){return iso(new Date())}function person(id){return data.people.find(p=>p.id===id)||{name:'Unknown',color:'#999'}}function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.getElementById('todayLabel').textContent=fmt(new Date(),{day:'numeric',month:'short',year:'numeric'});document.getElementById('welcomeDate').textContent=fmt(new Date(),{weekday:'long',day:'numeric',month:'long'});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));render()});
function eventMarkers(e){
  const end=e.endDate||e.date;
  if(end<=e.date)return [e];
  let name=e.title;
  if(e.holidaySource && /^Victorian school holidays/i.test(name)){
    const month=from(e.date).getMonth()+1;
    name=month===12||month===1?'summer holidays':month<=5?'autumn school holidays':month<=8?'winter school holidays':'spring school holidays';
  }else{name=name.charAt(0).toLowerCase()+name.slice(1);}
  return [
    {...e,title:'Start of '+name,endDate:e.date,end:''},
    {...e,title:'End of '+name,date:end,endDate:end,start:'',end:e.end||''}
  ];
}
function displayEvents(){return data.events.flatMap(eventMarkers);}
function eventsFor(date){return displayEvents().filter(e=>e.date===date&&e.people.some(id=>selectedPeople.includes(id))).sort((a,b)=>Number(!!b.holidaySource)-Number(!!a.holidaySource))}
function holidaysFor(date){return displayEvents().filter(e=>e.holidaySource&&e.date===date)}
function shiftsFor(date){return data.shifts.filter(s=>s.date===date)}
const VIC_HOLIDAY_DATA_VERSION='1';
const VIC_SCHOOL_HOLIDAYS=[
  {start:'2026-04-03',end:'2026-04-19',term:'Term 1 break'},
  {start:'2026-06-27',end:'2026-07-12',term:'Term 2 break'},
  {start:'2026-09-19',end:'2026-10-04',term:'Term 3 break'},
  {start:'2026-12-21',end:'2027-01-27',term:'Summer break'},
  {start:'2027-03-26',end:'2027-04-11',term:'Term 1 break'},
  {start:'2027-06-26',end:'2027-07-11',term:'Term 2 break'},
  {start:'2027-09-18',end:'2027-10-03',term:'Term 3 break'},
  {start:'2027-12-20',end:'2028-01-27',term:'Summer break'},
  {start:'2028-04-01',end:'2028-04-17',term:'Term 1 break'},
  {start:'2028-07-01',end:'2028-07-16',term:'Term 2 break'},
  {start:'2028-09-23',end:'2028-10-08',term:'Term 3 break'},
  {start:'2028-12-22',end:'2029-01-29',term:'Summer break'},
  {start:'2029-03-30',end:'2029-04-15',term:'Term 1 break'},
  {start:'2029-06-30',end:'2029-07-15',term:'Term 2 break'},
  {start:'2029-09-22',end:'2029-10-07',term:'Term 3 break'},
  {start:'2029-12-24',end:'2030-01-29',term:'Summer break'},
  {start:'2030-04-06',end:'2030-04-22',term:'Term 1 break'},
  {start:'2030-06-29',end:'2030-07-14',term:'Term 2 break'},
  {start:'2030-09-21',end:'2030-10-06',term:'Term 3 break'}
];
function nthWeekday(year,month,weekday,nth){let first=new Date(year,month,1);return addDays(first,(weekday-first.getDay()+7)%7+7*(nth-1))}
function easterSunday(year){
  let a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
  return new Date(year,month-1,day);
}
function vicPublicHolidays(year){
  let holidays=[],add=(date,title,notes='')=>holidays.push({date:iso(date),title,notes});
  let newYear=new Date(year,0,1);add(newYear,"New Year's Day");
  if(newYear.getDay()===6)add(addDays(newYear,2),"New Year's Day (additional public holiday)");
  else if(newYear.getDay()===0)add(addDays(newYear,1),"New Year's Day (additional public holiday)");
  add(new Date(year,0,26),'Australia Day');
  add(nthWeekday(year,2,1,2),'Labour Day');
  let easter=easterSunday(year);
  add(addDays(easter,-2),'Good Friday');add(addDays(easter,-1),'Saturday before Easter Sunday');add(easter,'Easter Sunday');add(addDays(easter,1),'Easter Monday');
  add(new Date(year,3,25),'ANZAC Day');
  add(nthWeekday(year,5,1,2),"King's Birthday");
  let grandFinalFriday=new Date(year,8,30);
  while(grandFinalFriday.getDay()!==5)grandFinalFriday=addDays(grandFinalFriday,-1);
  add(grandFinalFriday,'Friday before AFL Grand Final','Provisional date: usually the last Friday in September; confirm against the official AFL schedule.');
  add(nthWeekday(year,10,2,1),'Melbourne Cup');
  let christmas=new Date(year,11,25),boxingDay=new Date(year,11,26);add(christmas,'Christmas Day');add(boxingDay,'Boxing Day');
  let reservedDates=new Set([iso(christmas),iso(boxingDay)]),observed=[];
  [[christmas,'Christmas Day'],[boxingDay,'Boxing Day']].forEach(([date,name])=>{
    if(date.getDay()!==0&&date.getDay()!==6)return;
    let observedDate=addDays(date,1);
    while(observedDate.getDay()===0||observedDate.getDay()===6||reservedDates.has(iso(observedDate))||observed.includes(iso(observedDate)))observedDate=addDays(observedDate,1);
    observed.push(iso(observedDate));add(observedDate,`${name} (additional public holiday)`);
  });
  return holidays;
}
function seedVicHolidays(){
  let currentYear=new Date().getFullYear(),yearsToAdd=Array.from({length:5},(_,i)=>currentYear+i),changed=false;
  if(data.vicHolidayDataVersion!==VIC_HOLIDAY_DATA_VERSION){
    data.events=data.events.filter(e=>e.holidaySource!=='victoria-auto');
    data.vicHolidayYears=[];data.vicSchoolHolidayIds=[];data.vicHolidayDataVersion=VIC_HOLIDAY_DATA_VERSION;changed=true;
  }
  let importedYears=new Set(data.vicHolidayYears||[]);
  yearsToAdd.forEach(year=>{
    if(importedYears.has(year))return;
    vicPublicHolidays(year).forEach(holiday=>{
      let id=`vic-public-${holiday.date}-${holiday.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`;
      if(!data.events.some(e=>e.id===id))data.events.push({id,title:`Public holiday · ${holiday.title}`,date:holiday.date,endDate:holiday.date,category:'Holidays/Travel',people:data.people.map(p=>p.id),start:'',end:'',location:'Melbourne, Victoria',notes:holiday.notes,holidaySource:'victoria-auto'});
    });
    importedYears.add(year);changed=true;
  });
  data.vicHolidayYears=[...importedYears];
  let importedSchool=new Set(data.vicSchoolHolidayIds||[]);
  VIC_SCHOOL_HOLIDAYS.filter(period=>Number(period.start.slice(0,4))>=currentYear-1&&Number(period.start.slice(0,4))<=currentYear+4).forEach(period=>{
    let id=`vic-school-${period.start}`;
    if(importedSchool.has(id))return;
    if(!data.events.some(e=>e.id===id))data.events.push({id,title:`Victorian school holidays · ${period.term}`,date:period.start,endDate:period.end,category:'Holidays/Travel',people:data.people.map(p=>p.id),start:'',end:'',location:'Melbourne, Victoria',notes:'Victorian government-school holiday dates.',holidaySource:'victoria-auto'});
    importedSchool.add(id);changed=true;
  });
  data.vicSchoolHolidayIds=[...importedSchool];
  if(changed)localStorage.setItem(KEY,JSON.stringify(data));
}
const VIC_API = 'https://discover.data.vic.gov.au/api/3/action/datastore_search';
const VIC_RESOURCE = 'caaa47de-8626-46a6-aa28-3d948c15c5d9';
let holidayRequest = null;
function holidayStatus(message){const el=document.getElementById('holidaySyncStatus');if(el)el.textContent=message;}
function normaliseVicRecords(records){
  const people=data.people.map(p=>p.id), events=[], school=new Set(), seen=new Set();
  function add(date,endDate,title,notes){
    const id='vic-api-'+date+'-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    if(seen.has(id))return;seen.add(id);
    events.push({id,date,endDate,title,notes,category:'Holidays/Travel',people:[...people],start:'',end:'',location:'Victoria',holidaySource:'victoria-auto'});
  }
  let publicCount=0;
  for(const r of records){
    const type=String(r.dateType??r.date_type??'').toUpperCase();
    if(!['PUBLIC_HOLIDAY','SCHOOL_HOLIDAY'].includes(type))continue;
    const date=String(r.important_date??r.date??'').slice(0,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||iso(from(date))!==date)throw Error('Unexpected holiday date format');
    if(type==='SCHOOL_HOLIDAY'){school.add(date);continue;}
    const name=String(r.name??'').trim();if(!name)throw Error('Missing public holiday name');
    add(date,date,'Public holiday · '+name,String(r.description??''));publicCount++;
  }
  if(!publicCount||!school.size)throw Error('The API did not return both holiday types');
  const days=[...school].sort();let start=days[0],end=start;
  for(const date of days.slice(1)){if(date===iso(addDays(from(end),1))){end=date;continue;}add(start,end,'Victorian school holidays','Victorian government schools');start=end=date;}
  add(start,end,'Victorian school holidays','Victorian government schools');
  return events;
}
function syncVicHolidays(force=false){
  if(!data.vicApiSyncedAt)seedVicHolidays();
  if(holidayRequest)return holidayRequest;
  if(!force&&Date.now()-Number(data.vicApiSyncedAt||0)<7*86400000){holidayStatus('Saved API holidays · last updated '+new Date(data.vicApiSyncedAt).toLocaleString('en-AU'));return Promise.resolve();}
  holidayStatus('Checking Victorian Government holiday dates…');
  holidayRequest=(async()=>{
    try{
      let records=[],offset=0,total;
      do{
        const url=new URL(VIC_API);url.searchParams.set('resource_id',VIC_RESOURCE);url.searchParams.set('limit','1000');url.searchParams.set('offset',String(offset));url.searchParams.set('sort','_id asc');
        const response=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('HTTP '+response.status);
        const json=await response.json();if(!json.success||!Array.isArray(json.result?.records))throw Error('Unexpected API response');
        const page=json.result.records;total=Number(json.result.total);records.push(...page);offset+=page.length;
        if(!Number.isFinite(total)||(!page.length&&offset<total)||offset>100000)throw Error('Incomplete API data');
      }while(offset<total);
      const events=normaliseVicRecords(records);
      const next={...data,events:[...data.events.filter(e=>e.holidaySource!=='victoria-auto'),...events],vicApiSyncedAt:Date.now()};
      localStorage.setItem(KEY,JSON.stringify(next));data=next;render();
      holidayStatus('Saved '+events.length+' holiday events · updated '+new Date(data.vicApiSyncedAt).toLocaleString('en-AU'));
    }catch(err){holidayStatus('Could not refresh holidays: '+err.message+'. Existing '+(data.vicApiSyncedAt?'saved API':'built-in')+' dates retained.');}
    finally{holidayRequest=null;}
  })();return holidayRequest;
}
function render(){renderDashboard();renderCalendar('work');renderCalendar('personal');renderFilters();renderPeople();loadTimesheet();renderConflicts()}
function getHomeStatus(personId) {
    let now = new Date();
    let currentDate = iso(now);
    let yesterday = iso(addDays(now, -1));
    let currentTime =
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0');

    // Check for an overnight shift from yesterday
    let overnight = data.shifts.find(s =>
        s.person === personId &&
        s.date === yesterday &&
        s.start &&
        s.finish &&
        s.finish < s.start &&
        currentTime < s.finish
    );

    if (overnight) {
        if (overnight.type === 'returning') {
            return {
                label: `🚆 Returning today · finishes ${overnight.finish}`,
                atHome: false
            };
        }

        return {
            label: overnight.type === 'away'
                ? '✈️ Away from home'
                : '📍 Working locally',
            atHome: false
        };
    }

    let shift = data.shifts.find(s =>
        s.person === personId &&
        s.date === currentDate
    );

    if (!shift) {
        return { label: '🏠 Home', atHome: true };
    }

    let overnightFinish =
        shift.start &&
        shift.finish &&
        shift.finish < shift.start;

    switch (shift.type) {

        case 'home':
            return {
                label: '🏠 Home',
                atHome: true
            };

        case 'oncall':
            return {
                label: '🟡 On call',
                atHome: true
            };

        case 'away':
            return {
                label: '✈️ Away from home',
                atHome: false
            };

        case 'returning':

            if (overnightFinish) {
                return {
                    label: `🚆 Returning tomorrow · finishes ${shift.finish}`,
                    atHome: false
                };
            }

            if (shift.finish && currentTime >= shift.finish) {
                return {
                    label: '🏠 Expected home',
                    atHome: true
                };
            }

            return {
                label: shift.finish
                    ? `🚆 Returning today · finishes ${shift.finish}`
                    : '🚆 Returning today',
                atHome: false
            };

        case 'local':

            if (shift.start && currentTime < shift.start) {
                return {
                    label: `🏠 Home · starts work ${shift.start}`,
                    atHome: true
                };
            }

            if (
                shift.finish &&
                !overnightFinish &&
                currentTime >= shift.finish
            ) {
                return {
                    label: '🏠 Expected home',
                    atHome: true
                };
            }

            return {
                label: shift.finish
                    ? `📍 Local work · finishes ${shift.finish}${overnightFinish ? ' tomorrow' : ''}`
                    : '📍 Local work',
                atHome: false
            };

        default:
            return {
                label: '❔ Status unknown',
                atHome: false
            };
    }
}
function renderDashboard() {

    let status = document.getElementById('homeStatus');

    status.innerHTML = data.people.map(p => {

        let homeStatus = getHomeStatus(p.id);

        return `
            <span class="person-pill">
                <i class="dot"
                   style="background:${p.color}">
                </i>
                <b>${esc(p.name)}</b>
                <span class="muted">
                    ${esc(homeStatus.label)}
                </span>
            </span>
        `;

    }).join('');

    let homeCount = data.people.filter(p =>
        getHomeStatus(p.id).atHome
    ).length;

    document.getElementById('homeCount').textContent =
        homeCount + ' expected home';

    // Today's personal events
    let list = displayEvents()
        .filter(e => e.date <= today() && (e.endDate||e.date) >= today())
        .sort((a, b) =>
            (a.start || '').localeCompare(b.start || '')
        );

    document.getElementById('todayAgenda').innerHTML =
        list.length
            ? list.map(eventRow).join('')
            : '<div class="empty">Nothing planned today. Enjoy the breathing room 🌿</div>';

    // Upcoming personal events
    let next = displayEvents()
        .filter(e =>
            e.date <= iso(addDays(new Date(), 7)) &&
            (e.endDate||e.date) >= today()
        )
        .sort((a, b) =>
            a.date.localeCompare(b.date) ||
            (a.start || '').localeCompare(b.start || '')
        );

    document.getElementById('upcomingAgenda').innerHTML =
        next.length
            ? next.map(eventRow).join('')
            : '<div class="empty">No upcoming events this week.</div>';

    let holidays = displayEvents()
        .filter(e =>
            e.holidaySource &&
            e.date <= iso(addDays(new Date(), 365)) &&
            (e.endDate || e.date) >= today()
        )
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 8);

    document.getElementById('holidayAgenda').innerHTML =
        holidays.length
            ? holidays.map(holidayRow).join('')
            : '<div class="empty">No upcoming holidays.</div>';
}

const categoryPalette = [["#FADADD", "#C43D52"], ["#FFE2C5", "#D57520"], ["#E7DDF8", "#8051BC"], ["#DCECCB", "#608A32"], ["#FFF0B5", "#AE8600"], ["#D7E8FF", "#3475C5"], ["#C9EFEA", "#16877D"], ["#F5D8EE", "#B33A91"]];
function categoryStyle(category){const [bg,accent]=categoryPalette[Object.keys(cats).indexOf(category)]||['#eeeeee','#777777'];return `--event-bg:${bg};--event-accent:${accent}`;}
function eventPeople(e){if(e.holidaySource)return '<span class="event-person">Everyone</span>';return (e.people||[]).map(id=>{const p=person(id),color=/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'#999999';return `<span class="event-person"><i style="background:${color}"></i>${esc(p.name)}</span>`}).join('')||'<span class="event-person">Unassigned</span>';}
function eventTimeLabel(e){
  if(e.start && e.end)return `${e.start} – ${e.end}`;
  if(e.start)return `Starts ${e.start}`;
  if(e.end)return `Ends ${e.end}`;
  return 'All day';
}
function personalChip(x){return `<button class="event-chip personal category-event" style="${categoryStyle(x.category)}" onclick="event.stopPropagation();editEvent('${x.id}')"><span class="event-name">${cats[x.category]||'📌'} ${esc(x.title)}</span>${(x.start||x.end)?`<span class="event-clock">${esc(eventTimeLabel(x))}</span>`:''}<span class="event-people">${eventPeople(x)}</span></button>`;}

function eventRow(e){let dateLabel=fmt(from(e.date),{day:'numeric',month:'short'})+(e.endDate&&e.endDate!==e.date?' – '+fmt(from(e.endDate),{day:'numeric',month:'short'}):'');return `<div class="agenda-item category-agenda" style="${categoryStyle(e.category)}"><div class="agenda-time">${dateLabel}</div><div><div class="agenda-title">${cats[e.category]||'📌'} ${esc(e.title)}</div><div class="agenda-meta">${esc(eventTimeLabel(e))}</div><div class="agenda-meta">${eventPeople(e)}${e.location?' · '+esc(e.location):''}</div></div></div>`}
function holidayRow(e){let dateLabel=fmt(from(e.date),{day:'numeric',month:'short'})+(e.endDate&&e.endDate!==e.date?' – '+fmt(from(e.endDate),{day:'numeric',month:'short'}):'');return `<div class="agenda-item"><div class="agenda-time">All day<br>${dateLabel}</div><div><div class="agenda-title">${cats[e.category]||'📌'} ${esc(e.title)}</div><div class="agenda-meta">Melbourne, Victoria${e.notes?' · '+esc(e.notes):''}</div></div></div>`}
function renderFilters(){const legend=document.getElementById('categoryLegend');if(legend)legend.innerHTML=Object.entries(cats).map(([name,icon])=>`<span class="category-key" style="${categoryStyle(name)}">${icon} ${esc(name)}</span>`).join('');document.getElementById('personFilters').innerHTML=data.people.map(p=>`<label><input type="checkbox" ${selectedPeople.includes(p.id)?'checked':''} onchange="togglePerson('${p.id}',this.checked)"><i class="dot" style="background:${p.color}"></i>${esc(p.name)}</label>`).join('')}
function togglePerson(id,on){selectedPeople=on?[...new Set([...selectedPeople,id])]:selectedPeople.filter(x=>x!==id);renderCalendar('personal')}
// Navigate both calendars using the selected calendar's view.
function moveAnchor(kind, direction) {
  const view = activeView[kind];
  if (!view || ![-1, 1].includes(direction)) return;
  if (view === 'month') {
    const target = new Date(anchor.getFullYear(), anchor.getMonth() + direction, 1);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(anchor.getDate(), last));
    anchor = target;
  } else {
    anchor = addDays(anchor, direction * (view === 'week' ? 7 : 1));
  }
  renderCalendar('work');
  renderCalendar('personal');
}
function goToday() {
  anchor = from(today());
  renderCalendar('work');
  renderCalendar('personal');
}
function jumpToDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const target = from(value);
  if (iso(target) !== value) return;
  anchor = target;
  renderCalendar('work');
  renderCalendar('personal');
}
function openDay(kind,date){
  anchor=from(date);
  activeView[kind]='day';
  renderCalendar('work');
  renderCalendar('personal');
}
function renderCalendar(kind) {
  let root = document.getElementById(kind + 'Calendar');
  let view = activeView[kind];
  let start, end, title;
  let a = from(iso(anchor));

  if (view === 'day') {
    start = new Date(a);
    end = addDays(start, 1);
    title = fmt(a, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  } else if (view === 'week') {
    let offset = (a.getDay() + 6) % 7;
    start = addDays(a, -offset);
    end = addDays(start, 7);
    title = fmt(start, { day: 'numeric', month: 'short' }) + ' – ' +
      fmt(addDays(end, -1), { day: 'numeric', month: 'short', year: 'numeric' });
  } else {
    start = new Date(a.getFullYear(), a.getMonth(), 1);
    let offset = (start.getDay() + 6) % 7;
    start = addDays(start, -offset);
    end = new Date(a.getFullYear(), a.getMonth() + 1, 1);
    end = addDays(end, (8 - end.getDay()) % 7);
    title = a.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
  }

  let html = `<div class="cal-head"><span>${title}</span><div class="cal-nav"><button aria-label="Previous ${view}" title="Previous ${view}" onclick="moveAnchor('${kind}',-1)">‹</button><button aria-label="Go to today" title="Go to today" style="width:auto;padding:0 8px" onclick="goToday()">Today</button><button aria-label="Next ${view}" title="Next ${view}" onclick="moveAnchor('${kind}',1)">›</button></div></div><div class="toolbar" style="padding:0 14px"><label for="${kind}JumpDate">Go to date</label><input id="${kind}JumpDate" type="date" value="${iso(a)}" onchange="jumpToDate(this.value)"></div>`;
  if (view === 'day') {
    html += '<div class="agenda">';
    let date = iso(start);
    let items = kind === 'work' ? shiftsFor(date) : eventsFor(date);
    if (kind === 'work') {
      let shifts = items.map(s => ({
        ...s,
        title: shiftLabel(s.type),
        start: s.start || '',
        people: [s.person],
        category: 'work'
      }));
      let holidays = holidaysFor(date);
      html += shifts.length || holidays.length
        ? shifts.map(x => `<div class="agenda-item"><div class="agenda-time">${esc(x.start || 'All day')}</div><div><div class="agenda-title">${shiftIcon(x.type)} ${esc(x.title)}</div><div class="agenda-meta">${esc(x.notes || '')}</div></div></div>`).join('') + holidays.map(holidayRow).join('')
        : '<div class="empty">No items for this day.</div>';
    } else {
      html += items.length
        ? items.map(eventRow).join('')
        : '<div class="empty">No items for this day.</div>';
    }
    html += '</div>';
  } else {
    html += '<div class="days">' +
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="day-name">${d}</div>`).join('');
    for (let d = new Date(start); d < end; d = addDays(d, 1)) {
      let date = iso(d);
      let out = view === 'month' && d.getMonth() !== a.getMonth();
      let isToday = date === today();
      let items = kind === 'work' ? [...holidaysFor(date), ...shiftsFor(date)] : eventsFor(date);
      html += `<div class="day ${out ? 'out' : ''} ${isToday ? 'today' : ''}" role="button" tabindex="0" aria-label="Open ${esc(fmt(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}" onclick="openDay('${kind}','${date}')" onkeydown="if(event.key==='Enter'||event.key===' ') {event.preventDefault();openDay('${kind}','${date}')}"><div class="day-num">${d.getDate()}</div>${items.slice(0, 3).map(x => kind === 'work' && x.holidaySource
        ? `<button class="event-chip holiday" onclick="event.stopPropagation();editEvent('${x.id}')">${cats[x.category] || '📌'} ${esc(x.title)}</button>`
        : kind === 'work'
          ? `<button class="event-chip work ${esc(x.type)}" onclick="event.stopPropagation();editShift('${x.id}')">${shiftIcon(x.type)} ${esc(shiftLabel(x.type))}${x.start ? `<span class="shift-start">${esc(x.start)}</span>` : ""}</button>`
          : personalChip(x)).join('')}${items.length > 3 ? `<div class="muted" style="font-size:9px">+${items.length - 3} more</div>` : ''}</div>`;
    }
    html += '</div>';
  }
  root.innerHTML = html;
  document.querySelectorAll('#' + kind + 'Views button').forEach(b => {
    b.classList.toggle('selected', b.dataset.view === view);
    b.onclick = () => {
      activeView[kind] = b.dataset.view;
      renderCalendar(kind);
    };
  });
}
function workOwner(){return data.people.find(p=>p.id===data.shifts.find(s=>data.people.some(p=>p.id===s.person))?.person)||data.people[0];}
function shiftIcon(t) {
    return {
        home: '🏠',
        oncall: '🟡',
        away: '✈️',
        returning: '🚆',
        local: '📍'
    }[t] || '🧰';
}
function shiftLabel(t) {
    return {
        home: 'Home',
        oncall: 'Available / on call',
        away: 'Away from home',
        returning: 'Returning home',
        local: 'Local work'
    }[t] || 'Shift';
}
function openModal(title,html){document.getElementById('modalTitle').textContent=title;document.getElementById('modalContent').innerHTML=html;document.getElementById('modalBackdrop').classList.add('show')}function closeModal(){document.getElementById('modalBackdrop').classList.remove('show');editing=null}
function openShift(id){let s=id?data.shifts.find(x=>x.id===id):null;editing=s?{kind:'shift',id}:null;openModal(s?'Edit shift':'Add work shift',`<form id="shiftForm"><div class="form-grid"><div class="field"><label>Date</label><input name="date" type="date" required value="${s?.date||iso(anchor)}"></div><div class="field"><label>Shift status</label><select name="type">${[['','Confirm shift status'],['home','🏠 Home'],['oncall','🟡 Available / on call'],['away','✈️ Away from home'],['returning','🚆 Returning home'],['local','📍 Local work']].map(([v,l])=>`<option value="${v}" ${s?.type===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>Start time</label><input name="start" type="time" value="${s?.start||''}"></div><div class="field"><label>Finish time</label><input name="finish" type="time" value="${s?.finish||''}"></div><div class="field full"><label>Notes</label><textarea name="notes">${esc(s?.notes||'')}</textarea></div></div><div class="form-actions">${s?'<button type="button" class="btn secondary" onclick="deleteShift(\''+s.id+'\')">Delete</button>':''}<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button><button class="btn">Save shift</button></div></form>`);document.getElementById('shiftForm').onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target));if(s)Object.assign(s,f);else data.shifts.push({id:crypto.randomUUID(),person:workOwner()?.id,...f});closeModal();save()}}
function editShift(id){openShift(id)}function deleteShift(id){data.shifts=data.shifts.filter(x=>x.id!==id);closeModal();save()}
function openEvent(id){let e=id?data.events.find(x=>x.id===id):null;editing=e?{kind:'event',id}:null;let chosen=e?.people||[data.people[0]?.id];openModal(e?'Edit event':'Add personal event',`<form id="eventForm"><div class="form-grid"><div class="field full"><label>Event name</label><input name="title" required placeholder="What is happening?" value="${esc(e?.title||'')}"></div><div class="field"><label>Start date</label><input name="date" type="date" required value="${e?.date||iso(anchor)}"></div><div class="field"><label>End date (optional)</label><input name="endDate" type="date" value="${e?.endDate&&e.endDate!==e.date?e.endDate:''}"></div><div class="field"><label>Category</label><select name="category">${Object.keys(cats).map(c=>`<option ${e?.category===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="field"><label>Start time</label><input name="start" type="time" value="${e?.start||''}"></div><div class="field"><label>End time</label><input name="end" type="time" value="${e?.end||''}"></div><div class="field full"><label>Location</label><input name="location" value="${esc(e?.location||'')}" placeholder="Optional"></div><div class="field full"><label>Assign people</label><div class="person-list">${data.people.map(p=>`<label class="person-check"><input type="checkbox" name="people" value="${p.id}" ${chosen.includes(p.id)?'checked':''}><i class="dot" style="background:${p.color}"></i>${esc(p.name)}</label>`).join('')}</div></div><div class="field full"><label>Notes</label><textarea name="notes">${esc(e?.notes||'')}</textarea></div></div><div id="conflictPreview" class="conflict"></div><div class="form-actions">${e?'<button type="button" class="btn secondary" onclick="deleteEvent(\''+e.id+'\')">Delete</button>':''}<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button><button class="btn">Save event</button></div></form>`);let form=document.getElementById('eventForm');form.onchange=()=>previewConflict(form);form.onsubmit=ev=>{ev.preventDefault();let f=Object.fromEntries(new FormData(form));f.people=[...form.querySelectorAll('[name="people"]:checked')].map(x=>x.value);f.endDate=f.endDate||f.date;if(f.endDate<f.date){alert('The end date must be on or after the start date.');return}if(!f.people.length){alert('Assign at least one person.');return}let conflict=findConflicts({...f,id:e?.id});if(conflict.length&&!confirm('There may be a scheduling conflict:\n'+conflict.join('\n')+'\n\nSave anyway?'))return;if(e)Object.assign(e,f);else data.events.push({id:crypto.randomUUID(),...f});closeModal();save()};previewConflict(form)}
function editEvent(id){openEvent(id)}function deleteEvent(id){data.events=data.events.filter(x=>x.id!==id);closeModal();save()}
function eventConflictInterval(e){
  if(!e.date)return null;
  const startDate=from(e.date), endDate=from(e.endDate||e.date);
  if(!Number.isFinite(+startDate)||!Number.isFinite(+endDate)||endDate<startDate)return null;
  const start=new Date(startDate), end=new Date(endDate);
  const setTime=(d,t)=>{const [h,m]=t.split(':').map(Number);d.setHours(h,m,0,0)};
  if(e.start)setTime(start,e.start);
  if(e.end)setTime(end,e.end);else end.setDate(end.getDate()+1);
  // A timed event ending earlier on the same date is an overnight event.
  if(end<start && e.start && e.end && +startDate===+endDate)end.setDate(end.getDate()+1);
  return end>=start?{start:+start,end:+end}:null;
}
function findConflicts(candidate){
  if(candidate.holidaySource)return [];
  const interval=eventConflictInterval(candidate);
  if(!interval||interval.start===interval.end)return [];
  return data.events.filter(e=>{
    if(e.holidaySource||e.id===candidate.id||!(e.people||[]).some(p=>(candidate.people||[]).includes(p)))return false;
    const other=eventConflictInterval(e);
    return other&&other.start<other.end&&interval.start<other.end&&other.start<interval.end;
  }).map(e=>`${e.title} (${e.start||'start of day'}${e.end?'–'+e.end:'–end of day'})`);
}
function previewConflict(form){
  const f=Object.fromEntries(new FormData(form));
  f.people=[...form.querySelectorAll('[name="people"]:checked')].map(x=>x.value);
  if(editing?.kind==='event')f.id=editing.id;
  const c=findConflicts(f),el=document.getElementById('conflictPreview');
  if(el){el.style.display=c.length?'block':'none';el.textContent=c.length?'⚠ Possible overlap with: '+c.join(', '):''}
}
function renderConflicts(){let found=[];for(let e of data.events){let c=findConflicts(e);if(c.length)found.push(`<div class="notice">⚠ <b>${esc(e.title)}</b> · ${fmt(from(e.date))}: overlaps with ${c.map(esc).join(', ')}</div>`)}document.getElementById('conflictList').innerHTML=found.length?'<div class="section-head"><h2>Potential conflicts</h2></div>'+found.join(''):'<p class="muted" style="font-size:12px">No overlapping events detected in saved events.</p>'}
function addPerson(){let name=prompt('Person’s name?');if(!name?.trim())return;data.people.push({id:crypto.randomUUID(),name:name.trim(),color:colors[data.people.length%colors.length]});selectedPeople.push(data.people.at(-1).id);data.events.filter(e=>e.holidaySource==='victoria-auto').forEach(e=>e.people.push(data.people.at(-1).id));save()}function renderPeople(){document.getElementById('peopleList').innerHTML=data.people.map(p=>`<div class="agenda-item"><i class="dot" style="background:${p.color};margin-top:7px"></i><div style="flex:1"><b>${esc(p.name)}</b><div class="agenda-meta">Personal calendar</div></div><button class="btn secondary small" onclick="renamePerson('${p.id}')">Rename</button><button class="btn secondary small" onclick="removePerson('${p.id}')">Remove</button></div>`).join('')||'<div class="empty">Add someone to get started.</div>'}function renamePerson(id){let p=person(id),n=prompt('New name',p.name);if(n?.trim()){p.name=n.trim();save()}}function removePerson(id){if(data.people.length<2){alert('Keep at least one person.');return}if(!confirm('Remove this person and their calendar assignments?'))return;data.people=data.people.filter(p=>p.id!==id);data.events.forEach(e=>e.people=e.people.filter(x=>x!==id));data.shifts.forEach(s=>{if(s.person===id)s.person=workOwner()?.id});selectedPeople=selectedPeople.filter(x=>x!==id);save()}
function loadTimesheet(){let week=iso(addDays(anchor,-((anchor.getDay()+6)%7)));let el=document.getElementById('timesheetWeek');if(!el.value)el.value=week;document.getElementById('timesheetNotes').value=data.notes[el.value]||''}function saveTimesheet(){let d=document.getElementById('timesheetWeek').value;data.notes[d]=document.getElementById('timesheetNotes').value;localStorage.setItem(KEY,JSON.stringify(data));alert('Timesheet notes saved.')}
async function requestLocation(){let out=document.getElementById('locationStatus');if(!navigator.geolocation){out.textContent='Location services are not available in this browser.';return}out.textContent='Requesting location permission…';navigator.geolocation.getCurrentPosition(pos=>{out.textContent=`Location checked: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}. Choose Local or Away when saving the shift.`},err=>{out.textContent='Location not shared: '+err.message},{enableHighAccuracy:false,timeout:10000})}
let rosterExtractedText='';
function loadExternalScript(src){if(document.querySelector(`script[src="${src}"]`))return Promise.resolve();return new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('Could not load the file reader. Check your internet connection.'));document.head.appendChild(s)})}
async function extractRosterFile(file){
  let name=file.name.toLowerCase(),type=file.type||'',text='';
  if(type.startsWith('image/')||/\.(png|jpe?g|gif|bmp|webp|tiff?)$/.test(name)){
    text=await recognizeRosterImage(file);
  }else if(/\.pdf$/.test(name)||type==='application/pdf'){
    await loadExternalScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    let pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
    let pages=[];
    for(let i=1;i<=pdf.numPages;i++){
      let page=await pdf.getPage(i),content=await page.getTextContent();
      let groups=[]; for(let item of content.items){let y=item.transform[5],g=groups.find(g=>Math.abs(g.y-y)<3);if(!g){g={y,items:[]};groups.push(g)}g.items.push(item)} let pageText=groups.sort((a,b)=>b.y-a.y).map(g=>g.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(x=>x.str).join(' ')).join('\n').trim();
      if(!pageText){
        let viewport=page.getViewport({scale:1.6}),canvas=document.createElement('canvas'),context=canvas.getContext('2d');
        canvas.width=viewport.width;canvas.height=viewport.height;
        await page.render({canvasContext:context,viewport}).promise;
        pageText=await recognizeRosterImage(canvas);
      }
      pages.push(pageText);
      document.getElementById('scanStatus').textContent=`Reading PDF page ${i} of ${pdf.numPages}`;
    }
    text=pages.join('\n');
  }else if(/\.docx$/.test(name)||type==='application/vnd.openxmlformats-officedocument.wordprocessingml.document'){
    await loadExternalScript('https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js');
    let htmlResult=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()});
    let host=document.createElement('div');
    host.innerHTML=htmlResult.value||'';
    host.querySelectorAll('table').forEach(table=>{
      let rows=[...table.querySelectorAll('tr')].map(tr=>{
        return [...tr.querySelectorAll('th,td')].map(cell=>{
          let value=(cell.innerText||cell.textContent||'').replace(/\s+/g,' ').trim();
          return value.replace(/\|/g,' ');
        }).join(' | ');
      });
      table.replaceWith(document.createTextNode(rows.join('\n')+'\n'));
    });
    host.querySelectorAll('p,br').forEach(el=>el.insertAdjacentText('beforebegin','\n'));
    text=(host.innerText||host.textContent||htmlResult.value||'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
  }else if(/\.(xlsx?|xlsm|ods|csv)$/.test(name)||type.includes('spreadsheet')||type.includes('excel')||type==='text/csv'){
    await loadExternalScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
    let workbook=XLSX.read(await file.arrayBuffer(),{type:'array',cellDates:true}),sheets=[];
    workbook.SheetNames.forEach(sheetName=>{
      let sheet=workbook.Sheets[sheetName];
      if(!sheet||!sheet['!ref'])return;
      let range=XLSX.utils.decode_range(sheet['!ref']),tableRows=[];
      for(let r=range.s.r;r<=range.e.r;r++){
        let row=[];
        for(let c=range.s.c;c<=range.e.c;c++){
          let cell=sheet[XLSX.utils.encode_cell({r,c})],value='';
          if(cell){
            if(cell.t==='d'&&cell.v instanceof Date)value=iso(cell.v);
            else if(cell.t==='n'&&cell.z&&XLSX.SSF.is_date(cell.z))value=XLSX.SSF.format('yyyy-mm-dd',cell.v);
            else value=cell.w??cell.v??'';
          }
          row.push(String(value).replace(/[\r\n|]+/g,' ').trim());
        }
        tableRows.push(row);
      }
      sheets.push(`${sheetName}\n${tableRows.map(row=>row.join(' | ')).join('\n')}`);
    });
    text=sheets.join('\n\n');
  }else if(/\.odt$/.test(name)||type==='application/vnd.oasis.opendocument.text'){
    await loadExternalScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
    let zip=await JSZip.loadAsync(await file.arrayBuffer()),documentXml=zip.file('content.xml');
    if(!documentXml)throw new Error('This OpenDocument file has no readable document content.');
    let xml=new DOMParser().parseFromString(await documentXml.async('text'),'application/xml');
    if(xml.querySelector('parsererror'))throw new Error('Could not decode the OpenDocument text.');
    text=[...xml.getElementsByTagName('*')].filter(el=>el.localName==='p'||el.localName==='h').map(el=>el.textContent.trim()).filter(Boolean).join('\n');
  }else if(/\.(html?|xml|json|txt|md|ics|rtf|log)$/.test(name)||type.startsWith('text/')){
    let raw=await file.text();
    if(/\.rtf$/i.test(name)||type==='application/rtf'||type==='text/rtf'){
      text=raw.replace(/\\'[0-9a-f]{2}/gi,' ').replace(/\\u-?\d+\??/g,' ').replace(/\\par[d]?/gi,'\n').replace(/\\tab/gi,' ').replace(/\\[a-z]+-?\d* ?/gi,' ').replace(/[{}]/g,'').trim();
    }else if(/\.(html?|xml)$/i.test(name)||type.includes('html')||type.includes('xml')){
      let parsed=new DOMParser().parseFromString(raw,'text/html');
      text=(parsed.body.innerText||parsed.body.textContent||'').replace(/\s+/g,' ').trim();
    }else{
      text=raw;
    }
  }else{
    let raw=await file.text();
    let printable=[...raw.slice(0,2000)].filter(char=>char==='\n'||char==='\r'||char==='\t'||char.charCodeAt(0)>=32).length/Math.max(1,Math.min(raw.length,2000));
    if(printable>.9)text=raw;
    else throw new Error(`Could not read ${file.name} as text or a supported document. If it is encrypted or a legacy binary format, export it as PDF, DOCX, XLSX, or CSV and scan again.`);
  }
  return text.trim();
}
async function recognizeRosterImage(source){
  await loadExternalScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
  let result=await Tesseract.recognize(source,'eng',{logger:m=>{if(m.status==='recognizing text')document.getElementById('scanStatus').textContent=`Recognizing text: ${Math.round((m.progress||0)*100)}%`}});
  return result.data.text||'';
}
function normaliseRosterTime(value){
  if(!value)return '';
  let v=value.toLowerCase().replace(/\s+/g,''),match=v.match(/^(\d{1,2})(?:[:.](\d{2}))?(am|pm)?$/);
  if(!match)return '';
  let hour=Number(match[1]),minute=match[2]?Number(match[2]):0,suffix=match[3];
  if(suffix==='pm'&&hour<12)hour+=12;
  if(suffix==='am'&&hour===12)hour=0;
  if(hour>23||minute>59)return '';
  return `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
}
const rosterDatePattern = /\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?|\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{4})?)\b/gi;
function rosterDateFromLine(line,year=new Date().getFullYear()){
  let raw=(line.match(rosterDatePattern)||[])[0];if(!raw)return '';
  let m=raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/),d,mo,y;
  if(m){[,y,mo,d]=m.map(Number)}else if(m=raw.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?$/)){d=+m[1];mo=+m[2];y=m[3]?+m[3]:year}else{m=raw.match(/^(\d+)(?:st|nd|rd|th)?\s+([a-z]+)(?:\s+(\d{4}))?$/i);if(!m)return '';d=+m[1];mo=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[2].slice(0,3).toLowerCase())+1;y=m[3]?+m[3]:year}
  if(y<100)y+=2000;let dt=new Date(y,mo-1,d);return dt.getFullYear()===y&&dt.getMonth()===mo-1&&dt.getDate()===d?iso(dt):'';
}
function formatRosterDateAU(isoDate){
  let match=isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match?`${match[3]}/${match[2]}/${match[1]}`:'';
}
function parseRosterDateAU(value){
  let match=value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(!match)return '';
  let day=Number(match[1]),month=Number(match[2]),year=Number(match[3]),date=new Date(year,month-1,day);
  return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day?iso(date):'';
}
function parseRosterShifts(text){
  let rows=[],seen=new Set(),owner=workOwner(),year=Number(text.match(/\b20\d{2}\b/)?.[0]||new Date().getFullYear());
  let lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const cells=l=>l.includes('|')?l.split('|').map(x=>x.trim()):l.includes('\t')?l.split('\t').map(x=>x.trim()):[l];
  const timePattern=/\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s*[ap]m)?\b|\b(?:1[0-2]|[1-9])\s*[ap]m\b|\b(?:[01]\d|2[0-3])[0-5]\d\s*(?:hrs?|h)\b/gi;
  const time=v=>{v=v.trim().replace(/\s*(?:hrs?|h)$/i,'');if(/^\d{4}$/.test(v))v=v.slice(0,2)+':'+v.slice(2);return normaliseRosterTime(v)};
  const clean=v=>v.replace(rosterDatePattern,'').replace(/\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/gi,'').replace(timePattern,'').replace(/\b(?:start|finish|end)\s*:\s*/gi,'').replace(/\s*\|\s*/g,' ').replace(/^\s*[-–—,:]+|[-–—,:]+\s*$/g,'').replace(/\s+/g,' ').trim();
  function infer(v){
    if(/\breturn(?:ing)?\s+(?:to\s+)?home\b|\b(?:horsham|wagga(?: wagga)?|dooen)\b\s*(?:to|->|→|[-–—])\s*melbourne\b/i.test(v))return 'returning';
    if(/\baway(?: from home)?\b|\bbarracks?\b|\b(?:horsham|wagga(?: wagga)?|dooen)\b|\btravel(?:ling)?\b/i.test(v))return 'away';
    if(/\bon[ -]?call\b|\bavailable\b/i.test(v))return 'oncall';
    if(/\b(?:bod|day off|off duty|annual leave|sick leave|home|off|leave)\b/i.test(v))return 'home';
    if(/\b(?:local|shuttles?|training|day shift)\b/i.test(v))return 'local';
    return '';
  }
  function add(date,description,start='',finish=''){
    if(!date||!description.trim()&&!start&&!finish)return;
    let stripped=description.replace(rosterDatePattern,'');let times=(stripped.match(timePattern)||[]).map(time).filter(Boolean);
    start=time(start)||times[0]||'';finish=time(finish)||times[1]||'';
    let notes=clean(description),type=infer(notes),key=[date,start,finish,type,notes].join('|');if(seen.has(key))return;seen.add(key);
    rows.push({date,person:owner?.id,start,finish,type,notes});
  }
  let header=null,pending=null;
  function flush(){if(pending){add(pending.date,pending.text);pending=null}}
  for(let line of lines){
    let c=cells(line),h=c.map(x=>x.toLowerCase()),dates=c.map(x=>rosterDateFromLine(x,year));
    let dateIdx=h.findIndex(x=>/^(?:shift )?(?:date|day|day\/date)$/.test(x));
    if(c.length>1&&dateIdx>=0){flush();header={dateIdx,start:h.findIndex(x=>/^(?:shift )?(?:start(?: time)?|from|begin)$/.test(x)),finish:h.findIndex(x=>/^(?:shift )?(?:finish(?: time)?|end(?: time)?|to)$/.test(x)),skip:h.map((x,i)=>/^(person|employee|staff|name|worker)$/.test(x)?i:-1)};continue}
    if(c.length>1&&dates.filter(Boolean).length>=2&&c.filter((x,i)=>dates[i]&&clean(x)).length===0){flush();header={grid:dates};continue}
    if(header?.grid&&c.length>1){header.grid.forEach((d,i)=>{if(d&&c[i]&&!rosterDateFromLine(c[i],year))add(d,c[i])});continue}
    if(header&&!header.grid&&c.length>1){let d=dates[header.dateIdx];if(d){flush();add(d,c.filter((x,i)=>![header.dateIdx,header.start,header.finish,...header.skip].includes(i)).join(' | '),c[header.start]||'',c[header.finish]||'');continue}}
    // Ignore date-range titles; split flattened text at every distinct date.
    if(/\b(?:roster|period|week commencing)\b/i.test(line)&&!infer(line)&&!(line.match(timePattern)||[]).length)continue;
    let matches=[...line.matchAll(rosterDatePattern)];
    if(matches.length){flush();for(let i=0;i<matches.length;i++){let m=matches[i],date=rosterDateFromLine(m[0],year),part=line.slice(m.index+m[0].length,matches[i+1]?.index??line.length);if(i===matches.length-1)pending={date,text:part};else add(date,part)}}else if(pending){pending.text+=' '+line}
  }
  flush();return rows.sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start));
}
function openRosterReview(){
  if(!rosterExtractedText.trim()){alert('No roster text was detected. Try a clearer image or another file format.');return}
  let rows=parseRosterShifts(rosterExtractedText);
  let detectedDates=[...new Set(rows.map(row=>row.date))].sort();
  let dateSummary=detectedDates.length?` across ${detectedDates.length} date${detectedDates.length===1?'':'s'} (${formatRosterDateAU(detectedDates[0])}${detectedDates.length>1?` to ${formatRosterDateAU(detectedDates[detectedDates.length-1])}`:''})`:'';
  let html=`<p class="muted" style="font-size:13px;margin-top:0">${rows.length?`${rows.length} likely shift${rows.length===1?'':'s'} detected${dateSummary}. Check each row before adding. Unrecognised statuses are unchecked until you confirm them.`:'No complete dates were detected. The extracted text is shown below, and you can enter shifts manually.'}</p><div class="roster-output" style="max-height:100px;margin-bottom:12px">${esc(rosterExtractedText)}</div>`;
  if(rows.length){
    html+=`<form id="rosterReviewForm"><div class="roster-review-wrap"><table class="roster-review"><thead><tr><th></th><th>Date</th><th>Start</th><th>Finish</th><th>Type</th><th>Notes / additional information</th></tr></thead><tbody>`;
    rows.forEach((r,i)=>{html+=`<tr><td><input type="checkbox" name="selected" value="${i}" ${r.type?'checked':''}></td><td><input name="date${i}" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" pattern="\\d{2}/\\d{2}/\\d{4}" value="${esc(formatRosterDateAU(r.date))}" aria-label="Date in dd/mm/yyyy format"></td><td><input name="start${i}" type="time" value="${esc(r.start)}"></td><td><input name="finish${i}" type="time" value="${esc(r.finish)}"></td><td><select name="type${i}">${[['','Confirm shift status'],['home','🏠 Home'],['oncall','🟡 Available / on call'],['away','✈️ Away from home'],['returning','🚆 Returning home'],['local','📍 Local work']].map(([v,l])=>`<option value="${v}" ${v===r.type?'selected':''}>${l}</option>`).join('')}</select></td><td><input name="notes${i}" type="text" value="${esc(r.notes)}" aria-label="Notes for shift on ${esc(formatRosterDateAU(r.date))}"></td></tr>`});
    html+='</tbody></table></div><div class="form-actions"><button type="button" class="btn secondary" onclick="closeModal()">Cancel</button><button class="btn">Import selected shifts</button></div></form>';
  }
  openModal('Review roster shifts',html);
  let form=document.getElementById('rosterReviewForm');
  if(form)form.onsubmit=e=>{
    e.preventDefault();
    let f=Object.fromEntries(new FormData(form)),selected=[...form.querySelectorAll('[name="selected"]:checked')].map(input=>Number(input.value));
    let datesByIndex=new Map(selected.map(i=>[i,parseRosterDateAU(form.elements.namedItem(`date${i}`)?.value||'')]));
    if(selected.some(i=>!datesByIndex.get(i))){alert('Enter each selected shift date as dd/mm/yyyy.');return}
    if(selected.some(i=>!f[`type${i}`])){alert('Confirm the shift status for every selected row.');return}
    if(!selected.length){alert('Select at least one shift to import.');return}
    const incoming=selected.map(i=>({
      id:crypto.randomUUID(), person:workOwner()?.id,
      date:datesByIndex.get(i), start:f[`start${i}`], finish:f[`finish${i}`],
      type:f[`type${i}`], notes:f[`notes${i}`]||''
    }));
    const dates=incoming.map(s=>s.date).sort();
    const first=dates[0], last=dates[dates.length-1];
    const inRange=s=>s.date>=first&&s.date<=last;
    const existing=data.shifts.filter(inRange);
    const commit=replace=>{
      const previous=data.shifts;
      const retained=replace?previous.filter(s=>!inRange(s)):previous.slice();
      data.shifts=[...retained,...incoming];
      try{localStorage.setItem(KEY,JSON.stringify(data))}catch(err){data.shifts=previous;alert('Unable to save roster. Existing shifts have not been changed.');return}
      closeModal();render();
      alert(`${incoming.length} shift(s) imported.${replace?` ${existing.length} old shift(s) replaced.`:''}`);
    };
    if(!existing.length){commit(false);return}
    openModal('Replace existing roster?',`<p>There are <strong>${existing.length} existing shift(s)</strong> between ${esc(formatRosterDateAU(first))} and ${esc(formatRosterDateAU(last))}.</p><p>Replace will delete all work shifts in this date range, including manually entered shifts and dates without a selected new shift, and import ${incoming.length} new shift(s). Personal events and holidays will not change.</p><div class="form-actions"><button type="button" class="btn secondary" id="rosterCancel">Cancel</button><button type="button" class="btn secondary" id="rosterKeep">Keep old &amp; add new</button><button type="button" class="btn" id="rosterReplace">Replace old shifts</button></div>`);
    document.getElementById('rosterCancel').onclick=()=>{closeModal();openRosterReview()};
    document.getElementById('rosterKeep').onclick=()=>commit(false);
    document.getElementById('rosterReplace').onclick=()=>commit(true);
  }
}
document.getElementById('rosterFile').onchange=async e=>{
  let file=e.target.files[0];if(!file)return;
  let card=document.getElementById('ocrCard'),out=document.getElementById('ocrText'),status=document.getElementById('scanStatus');
  card.classList.remove('hidden');out.textContent='Reading roster…';status.textContent=`${file.name} · ${Math.round(file.size/1024)} KB`;rosterExtractedText='';
  try{
    if(/\.doc$/.test(file.name.toLowerCase())||file.type==='application/msword')throw new Error('Legacy .doc files are not reliably readable in a browser. Open it in Word and save as .docx or PDF, then scan it again.');
    let text=await extractRosterFile(file);rosterExtractedText=text;
    out.textContent=text||'No readable text found. Try a clearer copy.';
    status.textContent=text?`${file.name} · ${text.length.toLocaleString()} characters extracted`:`${file.name} · No text found`;
  }catch(err){out.textContent=err.message||'Could not read this roster. Try another file format or enter shifts manually.';status.textContent='Scan unsuccessful'}
  e.target.value='';
};
function exportData(){let blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='daybook-backup.json';a.click();URL.revokeObjectURL(a.href)}function importData(){document.getElementById('importFile').click()}document.getElementById('importFile').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(!d.people||!d.events||!d.shifts)throw Error();data=d;selectedPeople=data.people.map(p=>p.id);syncVicHolidays();save();alert('Backup imported.')}catch(err){alert('That file is not a valid Daybook backup.')}e.target.value=''};
syncVicHolidays();
render();
setInterval(renderDashboard, 60000);
setInterval(()=>syncVicHolidays(), 60*60*1000);
// Newport weather: separate cache, independent of calendar data.
(()=>{
 const key='daybook-newport-weather-v1', interval=15*60*1000;
 const content=document.getElementById('weatherContent'), status=document.getElementById('weatherStatus'), button=document.getElementById('weatherRefresh');
 if(!content||!status||!button)return;
 let cached=null,busy=false,forecastOpen=false;
 const url=new URL('https://api.open-meteo.com/v1/forecast');
 url.search=new URLSearchParams({latitude:'-37.84',longitude:'144.88',timezone:'Australia/Melbourne',forecast_days:'7',temperature_unit:'celsius',wind_speed_unit:'kmh',current:'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'}).toString();
 const conditions=(code,day=1)=>{if(code===0)return [day?'☀️':'🌙','Clear'];if(code===1||code===2)return ['🌤️','Partly cloudy'];if(code===3)return ['☁️','Overcast'];if([45,48].includes(code))return ['🌫️','Fog'];if([51,53,55,56,57].includes(code))return ['🌦️','Drizzle'];if([61,63,65,66,67,80,81,82].includes(code))return ['🌧️','Rain'];if([71,73,75,77,85,86].includes(code))return ['❄️','Snow'];if([95,96,99].includes(code))return ['⛈️','Thunderstorms'];return ['—','Unavailable'];};
 const valid=x=>x&&Number.isFinite(x.current?.temperature_2m)&&Array.isArray(x.daily?.time)&&x.daily.time.length>0&&['weather_code','temperature_2m_max','temperature_2m_min','precipitation_probability_max'].every(k=>Array.isArray(x.daily[k])&&x.daily[k].length===x.daily.time.length)&&x.daily.time.every(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d));
 const num=(v,u='')=>Number.isFinite(v)?Math.round(v)+u:'—';
 const dayName=d=>new Intl.DateTimeFormat('en-AU',{weekday:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 function show(record, message=''){
  const {current:w,daily:d}=record.payload, [symbol,label]=conditions(w.weather_code,w.is_day);
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Melbourne',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part=k=>today.find(p=>p.type===k).value, date=part('year')+'-'+part('month')+'-'+part('day'), idx=d.time.indexOf(date);
  content.innerHTML=`<div class="weather-now"><span class="weather-symbol" aria-hidden="true">${symbol}</span><div><div class="weather-temp">${num(w.temperature_2m,'°C')}</div><strong>${label}</strong></div><div>Feels like ${num(w.apparent_temperature,'°C')}</div></div><div class="weather-details"><span>Low ${num(d.temperature_2m_min[idx],'°')}</span><span>High ${num(d.temperature_2m_max[idx],'°')}</span><span>Peak hourly rain chance ${num(d.precipitation_probability_max[idx],'%')}</span><span>Wind ${num(w.wind_speed_10m,' km/h')}</span></div><button type="button" id="weatherForecastToggle" aria-expanded="${forecastOpen}" aria-controls="weatherForecastPanel">${forecastOpen?'Hide':'Show'} 7-day forecast</button><div id="weatherForecastPanel" ${forecastOpen?'':'hidden'}><div class="weather-forecast">${d.time.map((date,i)=>{const [icon,desc]=conditions(d.weather_code[i]);return `<div class="weather-day"><strong>${dayName(date)}</strong><span class="weather-symbol" aria-hidden="true">${icon}</span><span>${desc}</span><strong>${num(d.temperature_2m_max[i],'°')} / ${num(d.temperature_2m_min[i],'°')}</strong><span>Rain ${num(d.precipitation_probability_max[i],'%')}</span></div>`}).join('')}</div></div>`;
  const toggle=content.querySelector('#weatherForecastToggle'), panel=content.querySelector('#weatherForecastPanel');
  toggle.addEventListener('click',()=>{forecastOpen=!forecastOpen;panel.hidden=!forecastOpen;toggle.setAttribute('aria-expanded',String(forecastOpen));toggle.textContent=(forecastOpen?'Hide':'Show')+' 7-day forecast';});
  status.textContent=(message?message+' · ':'')+'Retrieved '+new Date(record.savedAt).toLocaleString('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'medium',timeStyle:'short'})+' Melbourne time. Model-based conditions.';
 }
 async function refresh(force=false){
  if(busy)return;
  if(!force&&cached&&Date.now()-cached.savedAt<interval){show(cached);return;}
  busy=true;button.disabled=true;status.textContent='Updating weather…';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Weather request failed');const payload=await response.json();if(!valid(payload))throw Error('Invalid weather data');cached={savedAt:Date.now(),payload};try{localStorage.setItem(key,JSON.stringify(cached));}catch(e){}show(cached);}
  catch(e){if(cached)show(cached,'Offline or unavailable — showing saved forecast');else{content.textContent='Weather unavailable. Please try Refresh.';status.textContent='Unable to connect to Open-Meteo.';}}
  finally{clearTimeout(timeout);busy=false;button.disabled=false;}
 }
 try{const value=JSON.parse(localStorage.getItem(key));if(value&&Number.isFinite(value.savedAt)&&valid(value.payload)){cached=value;show(cached,'Saved forecast');}}catch(e){}
 button.addEventListener('click',()=>refresh(true));refresh();setInterval(()=>{if(!document.hidden)refresh();},interval);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});window.addEventListener('online',()=>refresh(true));
})();

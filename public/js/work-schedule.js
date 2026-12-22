/* work-schedule.js v1 */
(function initWS() {
  var G=function(id){return document.getElementById(id);};
  var yr=new Date().getFullYear(),mo=new Date().getMonth()+1;
  var dayOffs=[],schedCfg=null,editId=null;
  function apiFetch(u,opts){
    return fetch(u,opts).then(function(r){
      return r.json().then(function(d){
        if(!r.ok||!d.ok) throw new Error(d.message||"err");
        return d;
      });
    });
  }
  function loadAll(){
    var base="/api/admin/work-schedule";
    Promise.all([apiFetch(base+"?year="+yr+"&month="+mo),apiFetch(base+"/config")])
    .then(function(res){
      dayOffs=res[0].dayOffs||[];schedCfg=res[1].config||null;
      updateStats(res[0].stats);renderCalendar();
    }).catch(function(e){console.error("loadAll:",e.message);});
  }
  function updateStats(s){
    s=s||{};
    var t=G("ws-stat-total"),w=G("ws-stat-work"),o=G("ws-stat-off");
    if(t)t.textContent=s.totalDays||0;
    if(w)w.textContent=s.workDays||0;
    if(o)o.textContent=s.offDays||0;
  }
  function mkEl(tag,cls){var e=document.createElement(tag);if(cls)e.className=cls;return e;}
  function renderCalendar(){
    var grid=G("ws-cal-grid"); if(!grid)return;
    var nav=G("ws-nav-title"); if(nav)nav.textContent="Tháng "+mo+" / "+yr;
    var today=new Date();
    var daysInMonth=new Date(yr,mo,0).getDate();
    var first=new Date(yr,mo-1,1);
    var startOff=first.getDay()-1; if(startOff<0)startOff=6;
    var offMap={}; dayOffs.forEach(function(d){offMap[Number(d.day)]=d;});
    var cells=[],prevDays=new Date(yr,mo-1,0).getDate();
    for(var i=startOff-1;i>=0;i--)cells.push({day:prevDays-i,other:true});
    for(var d=1;d<=daysInMonth;d++)cells.push({day:d});
    var rem=(7-(cells.length%7))%7; for(var n=1;n<=rem;n++)cells.push({day:n,other:true});
    grid.innerHTML="";
    cells.forEach(function(cell){
      var div=mkEl("div","ws-cal-day");
      if(cell.other){div.classList.add("other-month");div.innerHTML="<span class=ws-day-num>"+cell.day+"</span>";grid.appendChild(div);return;}
      var date=new Date(yr,mo-1,cell.day),dow=date.getDay();
      var isToday=today.getFullYear()===yr&&today.getMonth()===mo-1&&today.getDate()===cell.day;
      if(dow===0||dow===6)div.classList.add("is-sunday");
      if(isToday)div.classList.add("today");
      var ev="";
      if(offMap[cell.day]){
        div.classList.add("is-dayoff");
        var off=offMap[cell.day],lbl=(off.title||"Nghỉ").substring(0,20);
        ev="<span class=ws-event-dayoff data-id="+off.id+">"+lbl+"</span>";
      }else if(dow===0){
        div.classList.add("is-dayoff");ev="<span class=ws-event-dayoff>Chủ nhật</span>";
      }else{ev="<span class=ws-event-work>Làm việc</span>";}
      div.innerHTML="<span class=ws-day-num>"+cell.day+"</span><div class=ws-events>"+ev+"</div><button class=ws-add-btn data-day="+cell.day+">+</button>";
      grid.appendChild(div);
    });
    grid.onclick=function(e){
      var ab=e.target.closest(".ws-add-btn");
      if(ab){openDayOffModal(Number(ab.dataset.day));return;}
      var ev2=e.target.closest(".ws-event-dayoff");
      if(ev2&&ev2.dataset.id)openEditModal(Number(ev2.dataset.id));
    };
  }
  function showOv(id){var o=document.getElementById("ws-overlay-"+id);if(o)o.classList.add("open");}
  function hideOv(id){var o=document.getElementById("ws-overlay-"+id);if(o)o.classList.remove("open");}
  var pb=G("ws-prev"),nb=G("ws-next"),tb=G("ws-today");
  if(pb)pb.onclick=function(){mo--;if(mo<1){mo=12;yr--;}loadAll();};
  if(nb)nb.onclick=function(){mo++;if(mo>12){mo=1;yr++;}loadAll();};
  if(tb)tb.onclick=function(){yr=new Date().getFullYear();mo=new Date().getMonth()+1;loadAll();};
  var osb=G("ws-open-schedule");
  if(osb)osb.onclick=function(){
    if(schedCfg){
      var fi=G("ws-morning-in"),fo=G("ws-morning-out"),ai=G("ws-afternoon-in"),ao=G("ws-afternoon-out");
      if(fi)fi.value=schedCfg.morning_addtime||"";
      if(fo)fo.value=schedCfg.morning_endtime||"";
      if(ai)ai.value=schedCfg.afternoon_addtime||"";
      if(ao)ao.value=schedCfg.afternoon_endtime||"";
    }
    showOv("schedule");
  };
  var csb=G("ws-close-schedule"); if(csb)csb.onclick=function(){hideOv("schedule");};
  var ssb=G("ws-save-schedule");
  if(ssb)ssb.onclick=function(){
    var pl={morningAddtime:G("ws-morning-in")?G("ws-morning-in").value:"",morningEndtime:G("ws-morning-out")?G("ws-morning-out").value:"",afternoonAddtime:G("ws-afternoon-in")?G("ws-afternoon-in").value:"",afternoonEndtime:G("ws-afternoon-out")?G("ws-afternoon-out").value:""};
    apiFetch("/api/admin/work-schedule",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(pl)})
      .then(function(){hideOv("schedule");loadAll();if(window.Swal)Swal.fire({toast:true,position:"top-end",icon:"success",title:"Da luu",showConfirmButton:false,timer:2200,timerProgressBar:true});})
      .catch(function(e){if(window.Swal)Swal.fire({icon:"error",title:"Loi",text:e.message});});
  };
  var ovs=G("ws-overlay-schedule"); if(ovs)ovs.onclick=function(e){if(e.target===ovs)hideOv("schedule");};
  var oab=G("ws-open-dayoff"); if(oab)oab.onclick=function(){openDayOffModal(null);};
  function openDayOffModal(day){
    var di=G("ws-dayoff-day"),ms=G("ws-dayoff-month"),ys=G("ws-dayoff-year"),ti=G("ws-dayoff-title");
    if(di)di.value=day||"";if(ms)ms.value=mo;if(ys)ys.value=yr;if(ti)ti.value="";
    showOv("dayoff");
  }
  var cdb=G("ws-close-dayoff"); if(cdb)cdb.onclick=function(){hideOv("dayoff");};
  var cndb=G("ws-cancel-dayoff"); if(cndb)cndb.onclick=function(){hideOv("dayoff");};
  var sdb=G("ws-save-dayoff");
  if(sdb)sdb.onclick=function(){
    var day=Number(G("ws-dayoff-day")?G("ws-dayoff-day").value:0);
    var month=Number(G("ws-dayoff-month")?G("ws-dayoff-month").value:0);
    var year=Number(G("ws-dayoff-year")?G("ws-dayoff-year").value:0);
    var title=G("ws-dayoff-title")?G("ws-dayoff-title").value.trim():"";
    if(!day||!month||!year){if(window.Swal)Swal.fire({icon:"warning",title:"Thieu thong tin",text:"Vui long nhap du ngay thang nam."});return;}
    apiFetch("/api/admin/work-schedule/dayoff",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({day:day,month:month,year:year,title:title})})
      .then(function(){hideOv("dayoff");loadAll();if(window.Swal)Swal.fire({toast:true,position:"top-end",icon:"success",title:"Da them ngay nghi",showConfirmButton:false,timer:2200,timerProgressBar:true});})
      .catch(function(e){if(window.Swal)Swal.fire({icon:"error",title:"Loi",text:e.message});});
  };
  var ovd=G("ws-overlay-dayoff"); if(ovd)ovd.onclick=function(e){if(e.target===ovd)hideOv("dayoff");};
  function openEditModal(id){
    var off=dayOffs.find(function(d){return Number(d.id)===id;});
    if(!off)return; editId=id;
    var d=G("ws-edit-day"),m=G("ws-edit-month"),y=G("ws-edit-year"),t=G("ws-edit-title");
    if(d)d.value=off.day;if(m)m.value=off.month;if(y)y.value=off.year;if(t)t.value=off.title;
    showOv("edit");
  }
  var ceb=G("ws-close-edit"); if(ceb)ceb.onclick=function(){editId=null;hideOv("edit");};
  var cneb=G("ws-cancel-edit"); if(cneb)cneb.onclick=function(){editId=null;hideOv("edit");};
  var seb=G("ws-save-edit");
  if(seb)seb.onclick=function(){
    if(!editId)return;
    var day=Number(G("ws-edit-day")?G("ws-edit-day").value:0);
    var month=Number(G("ws-edit-month")?G("ws-edit-month").value:0);
    var year=Number(G("ws-edit-year")?G("ws-edit-year").value:0);
    var title=G("ws-edit-title")?G("ws-edit-title").value.trim():"";
    apiFetch("/api/admin/work-schedule/dayoff/"+editId,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({day:day,month:month,year:year,title:title})})
      .then(function(){editId=null;hideOv("edit");loadAll();if(window.Swal)Swal.fire({toast:true,position:"top-end",icon:"success",title:"Da cap nhat",showConfirmButton:false,timer:2200,timerProgressBar:true});})
      .catch(function(e){if(window.Swal)Swal.fire({icon:"error",title:"Loi",text:e.message});});
  };
  var deb=G("ws-delete-edit");
  if(deb)deb.onclick=function(){
    if(!editId)return; var cid=editId;
    if(!window.Swal){if(!confirm("Xoa ngay nghi?"))return;doDelete(cid);return;}
    Swal.fire({icon:"warning",title:"Xoa ngay nghi?",text:"Khong the hoan tac.",showCancelButton:true,confirmButtonText:"Xoa",cancelButtonText:"Huy"})
      .then(function(r){if(r.isConfirmed)doDelete(cid);});
  };
  function doDelete(id){
    apiFetch("/api/admin/work-schedule/dayoff/"+id,{method:"DELETE"})
      .then(function(){editId=null;hideOv("edit");loadAll();if(window.Swal)Swal.fire({toast:true,position:"top-end",icon:"success",title:"Da xoa",showConfirmButton:false,timer:2200,timerProgressBar:true});})
      .catch(function(e){if(window.Swal)Swal.fire({icon:"error",title:"Loi",text:e.message});});
  }
  var ove=G("ws-overlay-edit"); if(ove)ove.onclick=function(e){if(e.target===ove){editId=null;hideOv("edit");}};
  loadAll();
})();
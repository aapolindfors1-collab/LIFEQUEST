import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {supabase,supabaseConfigError} from './utils/supabase';
import {loadLifequestSave, saveLifequestSave} from './utils/lifequestSave';
import {applyPetInteraction,normalizePetCare,petIdleReaction} from './utils/petInteractions';
import {addMealEntry, normalizeDailyMealLogs, removeMealEntry} from './utils/mealEntries';
import {adjustWaterCount,withWaterGoal} from './utils/waterProgress';
import {createDefaultFocusTimer,finishFocusTimer,focusTimerRemainingSeconds,normalizeFocusTimer} from './utils/focusTimer';
import {goalIsDone, goalPeriodKey, goalProgress as getGoalProgress, goalTarget, moveGoalByVisibleItems, removeGoalAndPreserveHistory, updateWeeklyActivity, upsertGoal} from './utils/goalManagement';
import DailyCare from './components/DailyCare';
import PetCardView from './components/PetCard';
import PetCharacter, {getDefaultPetVariant,getPetBaseKey,getPetVariant,petTypes,petVariants} from './components/PetCharacter';
import FoodTracker from './components/FoodTracker';
import WaterTracker from './components/WaterTracker';
import GoalList from './components/GoalList';
import WeeklyOverview from './components/WeeklyOverview';
import FocusTimer from './components/FocusTimer';
import WelcomeBanner from './components/WelcomeBanner';
import './style.css';

const seed = [
 {id:'a1',title:'Petaa sänky',category:'Päivärutiinit',icon:'☀️',xp:10,repeat:'daily',days:[],time:'Aamu',active:true,done:[]},
 {id:'a2',title:'Juo 6 lasillista vettä',category:'Hyvinvointi',icon:'💧',xp:10,repeat:'daily',days:[],time:'Päivä',active:true,done:[]},
 {id:'a3',title:'Opiskele 25 minuuttia',category:'Opiskelu',icon:'📚',xp:20,repeat:'days',days:[1,2,3,4,5],time:'Päivä',active:true,done:[]},
 {id:'a4',title:'Kävely tai muu liikunta',category:'Liikunta',icon:'🌿',xp:15,repeat:'weekly',days:[1,3,5],time:'Iltapäivä',active:true,done:[]},
 {id:'a5',title:'Ruoki lemmikki',category:'Oikeat lemmikit',icon:'🐾',xp:15,repeat:'daily',days:[],time:'Aamu',active:true,done:[]},
 {id:'a6',title:'Iltarutiini',category:'Päivärutiinit',icon:'🌙',xp:10,repeat:'daily',days:[],time:'Ilta',active:true,done:[]}
];
const defaultMealGoals=()=>[
 {id:'breakfast',type:'breakfast',title:'Aamiainen',description:'Aloita päivä lempeästi',icon:'☀️',color:'#A8B5A0',active:true,repeat:'daily',days:[],goalAmount:1,xp:0,coins:0},
 {id:'lunch',type:'lunch',title:'Lounas',description:'Pieni tauko keskellä päivää',icon:'🥣',color:'#A8B5A0',active:true,repeat:'daily',days:[],goalAmount:1,xp:0,coins:0},
 {id:'dinner',type:'dinner',title:'Päivällinen',description:'Rauhallinen hetki itselle',icon:'🍲',color:'#A8B5A0',active:true,repeat:'daily',days:[],goalAmount:1,xp:0,coins:0},
 {id:'snack',type:'snack',title:'Välipala',description:'Pieni energiahetki',icon:'🍐',color:'#A8B5A0',active:true,repeat:'daily',days:[],goalAmount:1,xp:0,coins:0},
];
const defaultWaterGoal=()=>({id:'water-goal',title:'Vettä, pieni kulaus kerrallaan',description:'Pidä itsestäsi huolta pienin siemauksin.',category:'Vedenjuonti',icon:'💧',color:'#A8B5A0',active:true,repeat:'daily',days:[],goalAmount:6,xp:0,coins:0});
const todayKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmt = d => new Intl.DateTimeFormat('fi-FI',{weekday:'long',day:'numeric',month:'long'}).format(d);
const weekday = d => (d.getDay()+6)%7;
const defaultPetCare=()=>({affection:0,happiness:65,mood:'idle',resting:false,rewardDate:'',rewardedActions:[]});
const empty = () => ({tasks:seed,mealGoals:defaultMealGoals(),waterGoalConfig:defaultWaterGoal(),mealGoal:4,focusTimer:createDefaultFocusTimer(),xp:0,coins:0,petName:'Papu',petSpecies:'🐱',petAppearances:{},petMood:'Oletpa ollut reipas tänään!',petCare:defaultPetCare(),accessories:['🌿'],equipped:'🌿',roomTheme:'moss',dailyLog:{},focusSessions:[],history:[],settings:{name:'',weekStarts:1}});
function normalizeTasks(tasks){
 const source=Array.isArray(tasks)?tasks:seed;
 return source.map((task,index)=>({...task,id:task.id||crypto.randomUUID(),title:task.title||'Uusi tavoite',category:task.category||'Päivärutiinit',icon:task.icon||'✨',xp:Number(task.xp)||0,coins:Number.isFinite(Number(task.coins))?Number(task.coins):undefined,goalAmount:Math.max(1,Number(task.goalAmount)||1),days:Array.isArray(task.days)?task.days:[],active:task.active!==false,done:Array.isArray(task.done)?task.done:[],progress:task.progress&&typeof task.progress==='object'&&!Array.isArray(task.progress)?task.progress:{},periodCompletedAt:task.periodCompletedAt&&typeof task.periodCompletedAt==='object'&&!Array.isArray(task.periodCompletedAt)?task.periodCompletedAt:{},activityByDate:task.activityByDate&&typeof task.activityByDate==='object'&&!Array.isArray(task.activityByDate)?task.activityByDate:{},order:Number.isFinite(task.order)?task.order:index}));
}
function localKey(userId){return `lifequest-v2:${userId}`}
function load(userId){try{const saved=JSON.parse(localStorage.getItem(localKey(userId))||'{}'),defaults=empty();const {dailyLog}=normalizeDailyMealLogs(saved.dailyLog);return {...defaults,...saved,tasks:normalizeTasks(saved.tasks),mealGoals:Array.isArray(saved.mealGoals)?saved.mealGoals:defaults.mealGoals,waterGoalConfig:Object.hasOwn(saved,'waterGoalConfig')?saved.waterGoalConfig:defaults.waterGoalConfig,focusTimer:normalizeFocusTimer(saved.focusTimer),petCare:normalizePetCare(saved.petCare),dailyLog}}catch{return empty()}}
function QuestApp({user,onLogout}){
 const [db,setDb]=useState(()=>load(user.id)),[dbLoaded,setDbLoaded]=useState(false),[saveStatus,setSaveStatus]=useState('Ladataan'),[page,setPage]=useState('home'),[date,setDate]=useState(new Date()),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[query,setQuery]=useState(''),[category,setCategory]=useState('Kaikki'),[toast,setToast]=useState(''),[petReaction,setPetReaction]=useState('idle'),[petReactionKey,setPetReactionKey]=useState(0),[petFeedback,setPetFeedback]=useState(null),[petActiveAction,setPetActiveAction]=useState(''),[weekOffset,setWeekOffset]=useState(0),[weeklySelectedDate,setWeeklySelectedDate]=useState(null);
 const saveRow=useRef(null), saveTimer=useRef(null),petReactionTimer=useRef(null),petFeedbackTimer=useRef(null),petActionTimer=useRef(null),petActionAt=useRef(0),petFeedbackSequence=useRef(0),dbRef=useRef(db);
 dbRef.current=db;
 const key=todayKey(date), today=todayKey(new Date()), lvl=Math.floor(db.xp/100)+1, next=db.xp%100;
 const petStageIndex=lvl<3?1:lvl<6?2:lvl<10?3:lvl<20?4:5;
 const petLevel=['','Vauva','Kasvava ystävä','Nuori seikkailija','Aikuinen kumppani','Metsän vartija'][petStageIndex];
 useEffect(()=>{
   let active=true;
   setDbLoaded(false);
   setSaveStatus('Ladataan');
   loadLifequestSave(user.id).then(({row,data})=>{
     if(!active)return;
     saveRow.current=row;
     if(data){const defaults=empty(),{dailyLog}=normalizeDailyMealLogs(data.dailyLog),localTimer=normalizeFocusTimer(dbRef.current.focusTimer),savedTimer=normalizeFocusTimer(data.focusTimer),focusTimer=localTimer.updatedAt>savedTimer.updatedAt?localTimer:savedTimer;setDb({...defaults,...data,tasks:normalizeTasks(data.tasks),mealGoals:Array.isArray(data.mealGoals)?data.mealGoals:defaults.mealGoals,waterGoalConfig:Object.hasOwn(data,'waterGoalConfig')?data.waterGoalConfig:defaults.waterGoalConfig,focusTimer,petCare:normalizePetCare(data.petCare),dailyLog});}
     setDbLoaded(true);
     setSaveStatus('Pilvitallennus käytössä');
   }).catch(()=>{if(active)setDbLoaded(true);setSaveStatus('Tallennus virhetilassa')});
   return ()=>{active=false};
 },[user.id]);
 useEffect(()=>{
   if(!dbLoaded)return;
   localStorage.setItem(localKey(user.id),JSON.stringify(db));
   setSaveStatus('Tallennetaan...');
   clearTimeout(saveTimer.current);
   saveTimer.current=setTimeout(async()=>{
     const result=await saveLifequestSave(user.id,db,saveRow.current);
     if(result.ok) setSaveStatus('Tallennettu pilveen');
     else setSaveStatus('Tallennus epäonnistui');
   },500);
   return ()=>clearTimeout(saveTimer.current);
 },[db,dbLoaded,user.id]);
 useEffect(()=>{
   if(!dbLoaded||typeof window==='undefined'||!('Notification' in window))return;
   const checkReminders=()=>{
     if(Notification.permission!=='granted')return;
     const now=new Date(),dateKey=todayKey(now),time=`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
     const weekdayIndex=weekday(now),todayLog=db.dailyLog?.[dateKey]||{};
     const reminders=[...db.tasks,...(todayLog.goals||[]),...(db.mealGoals||[]),...(db.waterGoalConfig?[db.waterGoalConfig]:[])];
     reminders.forEach(goal=>{
       if(goal.active===false||goal.reminder!==time)return;
       const scheduled=goal.repeat==='once'?goal.date===dateKey:
         goal.repeat==='days'||goal.repeat==='weekly'?(goal.days||[]).includes(weekdayIndex):true;
       if(!scheduled)return;
       if((db.tasks.includes(goal)&&taskDone(goal,dateKey))||(!db.tasks.includes(goal)&&goal.done))return;
       if(goal===db.waterGoalConfig&&(todayLog.water||0)>=(todayLog.waterGoal||goal.goalAmount||6))return;
       if((todayLog.meals||[]).some(meal=>goal.type==='custom'?meal.goalId===goal.id:meal.type===goal.type))return;
       const reminderKey=`lifequest-reminder:${user.id}:${dateKey}:${goal.id}:${time}`;
       if(sessionStorage.getItem(reminderKey))return;
       try{
         new Notification(goal.title||'LIFEQUEST-tavoite',{body:goal.description||'Pieni hetki itsellesi 🌱'});
         sessionStorage.setItem(reminderKey,'sent');
       }catch(error){console.error('LIFEQUEST reminder could not be displayed.',error)}
     });
   };
   checkReminders();
   const timer=window.setInterval(checkReminders,15000);
   return ()=>window.clearInterval(timer);
 },[db,dbLoaded,user.id]);
 const persist = nextDb => {dbRef.current=nextDb;setDb(nextDb);localStorage.setItem(localKey(user.id),JSON.stringify(nextDb))};
 const reactToPet = reaction=>{clearTimeout(petReactionTimer.current);setPetReaction(reaction);setPetReactionKey(value=>value+1);petReactionTimer.current=setTimeout(()=>{setPetReaction(petIdleReaction(dbRef.current.petCare));setPetReactionKey(value=>value+1)},1800)};
 useEffect(()=>{if(dbLoaded)setPetReaction(petIdleReaction(db.petCare))},[dbLoaded,db.petCare?.resting,db.petCare?.mood]);
 useEffect(()=>()=>{clearTimeout(petReactionTimer.current);clearTimeout(petFeedbackTimer.current);clearTimeout(petActionTimer.current)},[]);
 function interactWithPet(action){
   const now=Date.now();
   if(now-petActionAt.current<450)return;
   const current=dbRef.current,care=normalizePetCare(current.petCare);
   if(care.resting&&action!=='rest')return;
   const pet=petTypes.find(item=>item.species===current.petSpecies)||petTypes[0];
   const result=applyPetInteraction({current,action,pet,today:todayKey(new Date())});
   if(!result)return;
   petActionAt.current=now;
   persist(result.nextDb);
   setPetActiveAction(action);
   clearTimeout(petActionTimer.current);
   petActionTimer.current=setTimeout(()=>setPetActiveAction(''),1000);
   clearTimeout(petFeedbackTimer.current);
   setPetFeedback({id:++petFeedbackSequence.current,message:result.message});
   petFeedbackTimer.current=setTimeout(()=>setPetFeedback(null),2600);
   reactToPet(result.reaction);
 }
 const say = (s,reaction='happy')=>{setToast(s);setTimeout(()=>setToast(''),2200);reactToPet(reaction)};
 useEffect(()=>{
   if(!dbLoaded)return undefined;
   const timer=normalizeFocusTimer(db.focusTimer);
   if(timer.status!=='running'||timer.endsAt===null)return undefined;
   const checkForCompletion=()=>{
     const current=normalizeFocusTimer(dbRef.current.focusTimer);
     if(current.status!=='running'||current.endsAt!==timer.endsAt||focusTimerRemainingSeconds(current)>0)return;
     finishFocusPeriod(current);
   };
   checkForCompletion();
   const interval=window.setInterval(checkForCompletion,250);
   return ()=>window.clearInterval(interval);
 },[dbLoaded,db.focusTimer?.status,db.focusTimer?.endsAt]);
 const goalProgress=(goal,dateKey=key)=>getGoalProgress(goal,dateKey);
 const taskDone=(task,dateKey=key)=>goalIsDone(task,dateKey);
 const visible = t => t.active !== false && (t.repeat==='daily'||(t.repeat==='days'&&(t.days||[]).includes(weekday(date)))||(t.repeat==='once'&&t.date===key));
 const dayTasks=db.tasks.filter(visible), completed=dayTasks.filter(t=>taskDone(t,key)).length;
 const completion=dayTasks.length?Math.round(completed/dayTasks.length*100):0;
 const todayHistory=db.history.filter(entry=>entry.date===today);
 const todayXp=todayHistory.reduce((total,entry)=>total+(entry.xp||0),0);
 const todayCoins=todayHistory.reduce((total,entry)=>total+(Number.isFinite(entry.coins)?entry.coins:Math.max(1,Math.floor((entry.xp||0)/10))),0);
 const historyDates=new Set(db.history.map(entry=>entry.date));
 let streakDays=0;
 const streakDate=new Date();
 if(!todayHistory.length)streakDate.setDate(streakDate.getDate()-1);
 while(streakDays<365){
   const streakKey=todayKey(streakDate);
   if(!historyDates.has(streakKey))break;
   streakDays+=1;
   streakDate.setDate(streakDate.getDate()-1);
 }
 function taskCoins(task){return Math.max(0,Number.isFinite(Number(task.coins))?Number(task.coins):Math.max(1,Math.floor((task.xp||0)/10)))}
 function setTaskProgress(task,requested,dateKey=key){
   const target=goalTarget(task),period=goalPeriodKey(task,dateKey),oldProgress=goalProgress(task,dateKey),oldDone=taskDone(task,dateKey),value=Math.min(target,Math.max(0,Math.floor(requested))),newDone=value>=target;
   const progress={...(task.progress||{}),[period]:value},periodCompletedAt={...(task.periodCompletedAt||{})},activityByDate=updateWeeklyActivity(task.activityByDate||{},task,dateKey,value-oldProgress);
   const history=[...db.history],tasks=db.tasks.map(item=>item.id===task.id?{...item,progress,periodCompletedAt,activityByDate}:item);
   let xpDelta=0,coinsDelta=0;
   if(!oldDone&&newDone){
     periodCompletedAt[period]=dateKey;
     const xp=Number(task.xp)||0,coins=taskCoins(task);
     history.push({id:task.id,title:task.title,category:task.category,icon:task.icon,color:task.color,date:dateKey,xp,coins});
     xpDelta=xp;coinsDelta=coins;
     tasks.forEach(item=>{if(item.id===task.id)item.periodCompletedAt=periodCompletedAt});
   }else if(oldDone&&!newDone){
     const priorIndex=history.findIndex(entry=>entry.id===task.id&&(entry.date===periodCompletedAt[period]||(entry.date&&goalPeriodKey(task,entry.date)===period)));
     if(priorIndex>=0){const [entry]=history.splice(priorIndex,1);xpDelta=-(entry.xp||0);coinsDelta=-(entry.coins||0)}
     const completedOn=periodCompletedAt[period]||dateKey;
     delete periodCompletedAt[period];
     tasks.forEach(item=>{if(item.id===task.id){item.periodCompletedAt=periodCompletedAt;item.done=(item.done||[]).filter(day=>day!==completedOn)}});
   }
   tasks.forEach(item=>{if(item.id===task.id)item.activityByDate=activityByDate});
   if(newDone&&!(task.done||[]).includes(dateKey))tasks.forEach(item=>{if(item.id===task.id)item.done=[...(item.done||[]),dateKey]});
   if(!newDone)tasks.forEach(item=>{if(item.id===task.id)item.done=(item.done||[]).filter(day=>day!==dateKey)});
   persist({...db,tasks,history,xp:Math.max(0,db.xp+xpDelta),coins:Math.max(0,db.coins+coinsDelta)});
   if(!oldDone&&newDone){const levelUp=Math.floor((db.xp+xpDelta)/100)>Math.floor(db.xp/100);say(`Hienoa! +${Number(task.xp)||0} XP ✨`,levelUp?'celebrate':'excited')}
   else if(oldDone&&!newDone)say('Suoritus peruttu','relaxed');
 }
 function toggleTask(task,dateKey=key){setTaskProgress(task,taskDone(task,dateKey)?0:goalTarget(task),dateKey)}
 function adjustTaskProgress(task,direction,dateKey=key){setTaskProgress(task,goalProgress(task,dateKey)+direction,dateKey)}
 function saveTask(e){
   e.preventDefault();
   const f=new FormData(e.currentTarget), title=String(f.get('title')||'').trim();
   const item={
     id:editing?.id||crypto.randomUUID(),title,description:String(f.get('description')||'').trim(),
     category:String(f.get('category')||'Päivärutiinit'),icon:String(f.get('icon')||'✨').trim(),
     color:String(f.get('color')||'#A8B5A0'),xp:Math.max(0,Number(f.get('xp'))||0),
     coins:Math.max(0,Number(f.get('coins'))||0),goalAmount:editing?._scope==='meal'?1:Math.max(1,Number(f.get('goalAmount'))||1),
     repeat:String(f.get('repeat')||'daily'),days:f.getAll('days').map(Number),
     time:String(f.get('time')||'').trim(),reminder:String(f.get('reminder')||'').trim(),
     date:String(f.get('date')||''),active:f.get('active')==='on',
     done:editing?.done||[],progress:editing?.progress||{},periodCompletedAt:editing?.periodCompletedAt||{},activityByDate:editing?.activityByDate||{},order:editing?.order??db.tasks.length
   };
   if(item.reminder&&typeof Notification!=='undefined'&&Notification.permission==='default'){
     Notification.requestPermission().catch(error=>console.error('LIFEQUEST reminder permission request failed.',error));
   }
   if(editing?._scope==='meal'){
     const mealGoals=db.mealGoals||[];
     const mealGoal={...item,type:editing.type||'custom'};
     persist({...db,mealGoals:upsertGoal(mealGoals,mealGoal)});
   }else if(editing?._scope==='water'){
     persist({...db,waterGoalConfig:item,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,waterGoal:item.goalAmount}}});
   }else if(editing?._scope==='care'){
     const current=daily.goals||[];
     const careGoal={...item,label:item.title,done:editing.done||false,kind:editing.kind||'custom',progress:editing.progress||{}};
     updateDaily({goals:editing.id?current.map(goal=>goal.id===editing.id?careGoal:goal):[...current,careGoal]});
   }else{
     persist({...db,tasks:upsertGoal(db.tasks,item)});
   }
   setModal(false);setEditing(null);say('Tavoite tallennettu 🌱');
 }
  function deleteTask(id,scope){
    if(!confirm('Poistetaanko tämä tavoite? Suoritushistoria ja aiemmat kirjaukset säilyvät tilastoissa.'))return;
     if(scope==='care'){
       const goal=(daily.goals||[]).find(item=>item.id===id);
       let history=[...db.history];
       if(goal?.done){
         const index=history.findIndex(entry=>entry.id===id&&entry.date===key),snapshot={id,title:goal.title||goal.label,category:goal.category||'Itsestä huolehtiminen',icon:goal.icon||'🌿',color:goal.color,date:key,xp:Number(goal.xp)||0,coins:Number(goal.coins)||0};
         if(index<0)history.push(snapshot);
         else history[index]={...history[index],title:history[index].title||snapshot.title,category:history[index].category||snapshot.category,icon:history[index].icon||snapshot.icon,color:history[index].color||snapshot.color};
       }
       persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,goals:(daily.goals||[]).filter(item=>item.id!==id)}},history});
     }
    else if(scope==='meal')persist({...db,mealGoals:(db.mealGoals||[]).filter(goal=>goal.id!==id)});
    else if(scope==='water')persist({...db,waterGoalConfig:null});
     else {
        const result=removeGoalAndPreserveHistory(db.tasks,db.history,id,taskCoins);
        persist({...db,tasks:result.goals,history:result.history});
     }
   setModal(false);setEditing(null);say('Tavoite poistettu');
 }
 function openEdit(t,care=false){setEditing(care?{...t,title:t.title||t.label,_scope:'care'}:t);setModal(true)}
 function editMealGoal(goal){setEditing({...goal,_scope:'meal'});setModal(true)}
 function editWaterGoal(){if(db.waterGoalConfig)setEditing({...db.waterGoalConfig,goalAmount:daily.waterGoal||db.waterGoalConfig.goalAmount,_scope:'water'});else setEditing({_scope:'water',...defaultWaterGoal(),goalAmount:daily.waterGoal||6,id:undefined});setModal(true)}
 function newTask(repeat=page==='weekly'?'weekly':null){setEditing(repeat==='weekly'?{category:'Viikoittaiset tavoitteet',icon:'🌿',color:'#A8B5A0',xp:10,coins:1,goalAmount:1,repeat:'weekly',days:[],active:true}:null);setModal(true)}
 function newCareGoal(){setEditing({_scope:'new-task',category:'Itsestä huolehtiminen',icon:'🌿',color:'#A8B5A0',xp:10,coins:1,goalAmount:1,repeat:'daily',days:[],active:true});setModal(true)}
  function newMealGoal(){setEditing({_scope:'meal',category:'Ruoka ja ateriat',type:'custom',icon:'🍐',color:'#A8B5A0',xp:0,coins:0,goalAmount:1,repeat:'daily',days:[],active:true});setModal(true)}
  function newWaterGoal(){setEditing({_scope:'water',...defaultWaterGoal(),id:undefined});setModal(true)}
  function toggleMealGoal(goal){persist({...db,mealGoals:(db.mealGoals||[]).map(item=>item.id===goal.id?{...item,active:item.active===false}:item)})}
  function moveMealGoal(goal,direction){
    const goals=db.mealGoals||[],reordered=moveGoalByVisibleItems(goals,goals,goal.id,direction);
    if(reordered!==goals)persist({...db,mealGoals:reordered});
  }
  function changeWaterGoal(waterGoal){
    const target=Math.min(100,Math.max(1,Math.floor(Number(waterGoal)||1))),config=db.waterGoalConfig;
    persist({...db,waterGoalConfig:{...(config||defaultWaterGoal()),goalAmount:target},dailyLog:{...(db.dailyLog||{}),[key]:withWaterGoal(daily,target)}});
  }
  function toggleWaterGoal(){if(db.waterGoalConfig)persist({...db,waterGoalConfig:{...db.waterGoalConfig,active:db.waterGoalConfig.active===false}})}
 function toggleTaskActive(task){persist({...db,tasks:db.tasks.map(item=>item.id===task.id?{...item,active:item.active===false}:item)})}
 function moveGoal(id,direction,items,care=false){
   const source=care?(daily.goals||[]):db.tasks,reordered=moveGoalByVisibleItems(source,items,id,direction);
   if(reordered===source)return;
   if(care)updateDaily({goals:reordered});else persist({...db,tasks:reordered});
 }
 const nav=[['home','⌂','Etusivu','ARKI'],['routines','☘','Rutiinit'],['weekly','▦','Viikkotavoitteet'],['food','🍽️','Ruoka ja ravinto'],['calendar','▦','Kalenteri'],['study','📚','Opiskelu'],['fitness','♡','Liikunta'],['wellbeing','☼','Hyvinvointi'],['petcare','🐾','Lemmikkien hoito'],['pet','🐱','Virtuaalilemmikki','PELI'],['shop','🎀','Kauppa'],['stats','▥','Tilastot'],['settings','⚙','Asetukset']];
 const title=nav.find(n=>n[0]===page)?.[2]||'LIFEQUEST';
 const cats=['Päivärutiinit','Viikoittaiset tavoitteet','Ruoka ja ateriat','Vedenjuonti','Liikunta','Opiskelu','Hyvinvointi','Itsestä huolehtiminen','Omat tavoitteet','Oikeat lemmikit','Oma tavoite'];
 const daily = db.dailyLog?.[key] || {water:0, waterGoal:db.waterGoalConfig?.goalAmount||6, meals:[], mealGoal:db.mealGoal||4, goals:[
   {id:'water',label:'Juo vettä päivän aikana',done:false,kind:'water'},
   {id:'food',label:'Syö päivän aikana riittävästi',done:false,kind:'food'}
 ]};
 const mealGoalValue=Number(db.mealGoal);
 const mealGoal=Number.isFinite(mealGoalValue)&&mealGoalValue>0?Math.floor(mealGoalValue):4;
 function updateDaily(patch){
   const current=db.dailyLog?.[key]||daily;
   persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...current,...patch}}});
 }
 function changeMealGoal(requested){
   const value=Number(requested);
   if(!Number.isSafeInteger(value)||value<1)return;
   persist({...db,mealGoal:value});
 }
 function setWaterCount(water){
   const waterCount=adjustWaterCount(water,0);
   const config=db.waterGoalConfig,goal=daily.waterGoal||config?.goalAmount||6;
   const history=[...db.history],existingIndex=config?history.findIndex(entry=>entry.id===config.id&&entry.date===key):-1;
   let xpDelta=0,coinsDelta=0;
   if(config&&config.active!==false&&(Number(config.xp)||Number(config.coins))&&(waterCount>=goal)!==(existingIndex>=0)){
     if(waterCount>=goal){
       const xp=Number(config.xp)||0,coins=Number(config.coins)||0;
       history.push({id:config.id,title:config.title,category:config.category||'Vedenjuonti',icon:config.icon||'💧',color:config.color,date:key,xp,coins});
       xpDelta=xp;coinsDelta=coins;
     }else{
       const [removed]=history.splice(existingIndex,1);xpDelta=-(removed.xp||0);coinsDelta=-(removed.coins||0);
     }
   }
   persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,water:waterCount,waterGoal:goal}},history,xp:Math.max(0,db.xp+xpDelta),coins:Math.max(0,db.coins+coinsDelta)});
 }
 function addWater(){if(!db.waterGoalConfig||db.waterGoalConfig.active===false)return;setWaterCount(adjustWaterCount(daily.water,1));say('Vesi kirjattu 💧','happy');}
 function removeWater(){if(!db.waterGoalConfig)return;setWaterCount(adjustWaterCount(daily.water,-1));}
 function addCareGoal(){newCareGoal()}
 function careGoalProgress(goal){
   const value=Number(goal.progress?.[key]);
   return Number.isFinite(value)?Math.min(goalTarget(goal),Math.max(0,Math.floor(value))):(goal.done?goalTarget(goal):0);
 }
 function setCareGoalProgress(goal,requested){
   if(goal.active===false)return;
   const target=goalTarget(goal),oldDone=Boolean(goal.done),value=Math.min(target,Math.max(0,Math.floor(requested))),newDone=value>=target;
   const progress={...(goal.progress||{}),[key]:value},goals=(daily.goals||[]).map(item=>item.id===goal.id?{...item,progress,done:newDone}:item);
   const history=[...db.history];let xpDelta=0,coinsDelta=0;
   if(!oldDone&&newDone){
     const xp=Number(goal.xp)||0,coins=Number(goal.coins)||0;
     history.push({id:goal.id,title:goal.title||goal.label,category:goal.category||'Itsestä huolehtiminen',icon:goal.icon||'🌿',color:goal.color,date:key,xp,coins});
     xpDelta=xp;coinsDelta=coins;
   }else if(oldDone&&!newDone){
     const index=history.findIndex(entry=>entry.id===goal.id&&entry.date===key);
     if(index>=0){const [entry]=history.splice(index,1);xpDelta=-(entry.xp||0);coinsDelta=-(entry.coins||0)}
   }
   persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,goals}},history,xp:Math.max(0,db.xp+xpDelta),coins:Math.max(0,db.coins+coinsDelta)});
   if(!oldDone&&newDone)say(goal.xp?`Hienoa! +${goal.xp} XP ✨`:'Tavoite kirjattu 🌱','happy');
   else if(oldDone&&!newDone)say('Suoritus peruttu','relaxed');
 }
 function toggleCareGoal(id){
   const goal=(daily.goals||[]).find(item=>item.id===id);
   if(goal)setCareGoalProgress(goal,goal.done?0:goalTarget(goal));
 }
 function adjustCareGoalProgress(goal,direction){setCareGoalProgress(goal,careGoalProgress(goal)+direction)}
 function toggleCareGoalActive(goal){
   updateDaily({goals:(daily.goals||[]).map(item=>item.id===goal.id?{...item,active:item.active===false}:item)});
 }

 function TaskList({items,dateKey=key,canComplete}) {
   return <GoalList items={items} isDone={task=>taskDone(task,dateKey)} getProgress={task=>goalProgress(task,dateKey)} onProgressChange={(task,direction)=>adjustTaskProgress(task,direction,dateKey)} onToggle={task=>toggleTask(task,dateKey)} onEdit={task=>openEdit(task)} onDelete={task=>deleteTask(task.id)} onToggleActive={toggleTaskActive} onMove={(task,direction)=>moveGoal(task.id,direction,items)} canComplete={canComplete}/>;
 }
 function CareGoalList({items}) {
   return <GoalList items={items} isDone={goal=>Boolean(goal.done)} getProgress={careGoalProgress} onProgressChange={adjustCareGoalProgress} onToggle={goal=>toggleCareGoal(goal.id)} onEdit={goal=>openEdit(goal,true)} onDelete={goal=>deleteTask(goal.id,'care')} onToggleActive={toggleCareGoalActive} onMove={(goal,direction)=>moveGoal(goal.id,direction,items,true)}/>;
 }
 function PetCard({onOpen,interactive=false}){const care=normalizePetCare(db.petCare);return <PetCardView name={db.petName} species={db.petSpecies} variant={getPetVariant(db.petSpecies,db.petAppearances)} accessory={db.equipped} encouragement={db.petMood} level={lvl} stage={petLevel} stageIndex={petStageIndex} xpProgress={next} reaction={petReaction} reactionKey={petReactionKey} mood={care.resting?'sleepy':care.mood} resting={care.resting} affection={care.affection} happiness={care.happiness} feedback={petFeedback} activeAction={petActiveAction} roomTheme={db.roomTheme||'moss'} onOpen={onOpen} onInteract={interactive&&dbLoaded?interactWithPet:undefined}/>}
 function addMeal(meal){
   const currentMeals=daily.meals||[];
   const result=addMealEntry(currentMeals,{...meal,loggedAt:new Date().toISOString()});
   if(!result.added){if(result.meals.length!==currentMeals.length)updateDaily({meals:result.meals});return;}
   const goal=(db.mealGoals||[]).find(item=>meal.goalId?item.id===meal.goalId:(meal.type!=='custom'&&item.type===meal.type));
   const xp=goal?.active!==false?Number(goal?.xp)||0:0,coins=goal?.active!==false?Number(goal?.coins)||0:0;
   const history=[...db.history];
   if(goal&&(xp||coins))history.push({id:goal.id,title:goal.title,category:'Ruoka ja ateriat',icon:goal.icon||'🍽️',color:goal.color,date:key,xp,coins});
   persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,meals:result.meals}},history,xp:db.xp+xp,coins:db.coins+coins});
   say('Ateria kirjattu. Hienoa, että pidät itsestäsi huolta 🌷','eating');
 }
 function removeMeal(meal){
   const meals=removeMealEntry(daily.meals||[],meal),goal=(db.mealGoals||[]).find(item=>meal.goalId?item.id===meal.goalId:(meal.type!=='custom'&&item.type===meal.type));
   const historyId=goal?.id||meal.goalId||(meal.type==='custom'?null:meal.type);
   const history=[...db.history],index=historyId?history.findIndex(entry=>entry.id===historyId&&entry.date===key):-1;
   let xpDelta=0,coinsDelta=0;
   if(index>=0){const [entry]=history.splice(index,1);xpDelta=-(entry.xp||0);coinsDelta=-(entry.coins||0)}
   persist({...db,dailyLog:{...(db.dailyLog||{}),[key]:{...daily,meals}},history,xp:Math.max(0,db.xp+xpDelta),coins:Math.max(0,db.coins+coinsDelta)});
   say('Ateriamerkintä poistettu.','relaxed');
 }
 function editMeal(mealId,patch){updateDaily({meals:(daily.meals||[]).map(meal=>meal.id===mealId?{...meal,...patch}:meal)})}
 function Dashboard(){return <><div className="hero"><div><span className="kicker">OMA TAHTI. OMA SEIKKAILU.</span><h1>Hei, ihanaa että olet täällä.</h1><p>Tänään riittää, että otat yhden pienen askeleen.</p></div><div className="hero-leaf">✿</div></div><div className="dashboard-grid"><div><section className="panel"><div className="panel-head"><div><span className="kicker">PÄIVÄN SUUNNITELMA</span><h2>{fmt(new Date())}</h2><p>{completed} / {dayTasks.length} tehtävää valmiina</p></div><button className="primary" onClick={newTask}>＋ Lisää tehtävä</button></div><div className="progress-track"><i style={{width:completion+'%'}}/></div><div className="progress-caption"><span>{completion}% tehty</span><span>{completion===100&&dayTasks.length?'Päivä paketissa! ✨':'Etene omaan tahtiin'}</span></div>{TaskList({items:dayTasks})}</section><section className="panel quote"><span>❝</span><div><b>Pieni muistutus</b><p>Sinun ei tarvitse tehdä kaikkea tänään. Johdonmukaisuus syntyy lempeydestä, ei täydellisyydestä.</p></div></section></div><div><section className="panel daily-care"><div className="panel-head"><div><span className="kicker">HYVINVOINNIN PIENET TEOT</span><h2>Päivän huolenpito</h2><p>Vettä ja ruokailuja – lempeästi seurattuna.</p></div></div>
 <WaterTracker water={daily.water||0} goal={daily.waterGoal||db.waterGoalConfig?.goalAmount||6} date={date} config={db.waterGoalConfig} onAdd={addWater} onRemove={removeWater} onGoalChange={changeWaterGoal} onEditGoal={editWaterGoal} onToggleGoal={toggleWaterGoal} onAddGoal={newWaterGoal}/>
 <FoodTracker meals={daily.meals||[]} mealGoals={db.mealGoals||[]} mealGoal={mealGoal} date={date} onAdd={addMeal} onRemove={removeMeal} onEditMeal={editMeal} onGoalChange={changeMealGoal} onAddGoal={newMealGoal} onEditGoal={editMealGoal} onToggleGoal={toggleMealGoal} onMoveGoal={moveMealGoal}/>
 <div className="care-card self-care-card"><div className="care-icon" aria-hidden="true">03</div><div className="care-main"><div className="care-title"><b>Omat lempeät tavoitteet</b><strong>{(daily.goals||[]).filter(g=>g.done).length}/{(daily.goals||[]).length} tehty</strong></div><p className="goal-hint">Ruokailun ja veden lisäksi voit seurata muita päivän pieniä huolenpidon hetkiä.</p><CareGoalList items={daily.goals||[]}/><button className="secondary add-goal" onClick={addCareGoal}>＋ Lisää oma tavoite</button></div></div>
 </section><section className="panel pet-panel"><div className="panel-head"><div><span className="kicker">MATKAKUMPPANISI</span><h2>Sinä ja {db.petName}</h2></div><button className="text-btn" onClick={()=>setPage('pet')}>Avaa →</button></div><PetCard onOpen={()=>setPage('pet')}/></section><section className="panel"><span className="kicker">TÄMÄN HETKEN ETENEMINEN</span><div className="metric-grid"><div><b>{db.xp}</b><small>KOKONAIS-XP</small></div><div><b>{lvl}</b><small>TASO</small></div><div><b>{db.coins}</b><small>KOLIKOT</small></div></div></section></div><WeeklyGoals compact/></div></>}
 function Calendar(){let first=new Date(date.getFullYear(),date.getMonth(),1),start=new Date(first);start.setDate(first.getDate()-weekday(first));let cells=Array.from({length:42},(_,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);return d});return <section className="panel"><div className="panel-head"><div><span className="kicker">SUUNNITTELE JA KATSO TAAKSE</span><h2>{new Intl.DateTimeFormat('fi-FI',{month:'long',year:'numeric'}).format(date)}</h2></div><div className="cal-nav"><button className="secondary" onClick={()=>setDate(new Date(date.getFullYear(),date.getMonth()-1,1))}>‹</button><button className="secondary" onClick={()=>setDate(new Date())}>Tänään</button><button className="secondary" onClick={()=>setDate(new Date(date.getFullYear(),date.getMonth()+1,1))}>›</button></div></div><div className="calendar"><div className="weekday">{['Ma','Ti','Ke','To','Pe','La','Su'].map(x=><b key={x}>{x}</b>)}</div><div className="cal-grid">{cells.map(d=>{let k=todayKey(d),done=db.tasks.filter(t=>t.done.includes(k)).length,planned=db.tasks.filter(t=>t.repeat==='daily'||((t.repeat==='days'||t.repeat==='weekly')&&t.days.includes(weekday(d)))).length;return <button key={k} className={'cal-day '+(d.getMonth()!==date.getMonth()?'outside':'')+(k===today?' today':'')+(k===key?' selected':'')} onClick={()=>setDate(d)}><span>{d.getDate()}</span>{done>0&&<i>{done} ✓</i>}{planned>0&&done===0&&<em>·</em>}</button>})}</div></div><div className="selected-date"><h3>{fmt(date)}</h3><p className="muted">{key===today?'Tänään':key>today?'Tuleva päivä':'Aiempi päivä'} · {db.tasks.filter(t=>t.done.includes(key)).length} suoritusta</p><TaskList items={db.tasks.filter(t=>t.repeat==='daily'||((t.repeat==='days'||t.repeat==='weekly')&&t.days.includes(weekday(date)))||t.date===key)}/></div></section>}
 function Routines(){
   const sectionCategories={study:['Opiskelu'],fitness:['Liikunta'],wellbeing:['Hyvinvointi','Ruoka ja ateriat','Vedenjuonti','Itsestä huolehtiminen','Omat tavoitteet','Oma tavoite'],petcare:['Oikeat lemmikit'],food:['Ruoka ja ateriat']};
   const items=db.tasks.filter(task=>(page!=='routines'||task.repeat!=='weekly')&&(page==='routines'||(sectionCategories[page]||[]).includes(task.category))).filter(task=>(task.title+' '+(task.description||'')).toLocaleLowerCase().includes(query.toLocaleLowerCase())&&(category==='Kaikki'||task.category===category));
   return <section className="panel"><div className="panel-head"><div><span className="kicker">SINUN SÄÄNTÖSI</span><h2>{title}</h2><p>Rakenna rutiinit, jotka sopivat oikeaan elämääsi.</p></div><button className="primary" onClick={newTask}>＋ Luo tavoite</button></div><div className="filters"><input placeholder="Hae tavoitteita..." value={query} onChange={e=>setQuery(e.target.value)}/><select value={category} onChange={e=>setCategory(e.target.value)}><option>Kaikki</option>{cats.map(c=><option key={c}>{c}</option>)}</select></div>{TaskList({items})}</section>
 }
 function WeeklyGoals({compact=false}={}){
   const offset=compact?0:weekOffset;
   const weekStart=new Date(),currentWeekday=weekday(weekStart);
   weekStart.setHours(0,0,0,0);
   weekStart.setDate(weekStart.getDate()-currentWeekday+(offset*7));
   const weekDays=Array.from({length:7},(_,index)=>{const day=new Date(weekStart);day.setDate(weekStart.getDate()+index);return day});
   const weekStartKey=todayKey(weekStart),weekEndKey=todayKey(weekDays[6]);
   const selectedKey=weeklySelectedDate&&weeklySelectedDate>=weekStartKey&&weeklySelectedDate<=weekEndKey?weeklySelectedDate:weekStartKey;
   const items=db.tasks.filter(task=>task.repeat==='weekly').sort((first,second)=>(first.order??0)-(second.order??0));
   const activeItems=items.filter(task=>task.active!==false);
   const totalTarget=activeItems.reduce((sum,task)=>sum+goalTarget(task),0);
   const totalProgress=activeItems.reduce((sum,task)=>sum+goalProgress(task,weekStartKey),0);
   const completion=totalTarget?Math.min(100,Math.round(totalProgress/totalTarget*100)):0;
   const weekLabel=offset===0?'Tämä viikko':`${new Intl.DateTimeFormat('fi-FI',{day:'numeric',month:'short'}).format(weekStart)} – ${new Intl.DateTimeFormat('fi-FI',{day:'numeric',month:'short',year:'numeric'}).format(weekDays[6])}`;
   if(compact){
     const todayKeyValue=todayKey(new Date()),todayWeekday=weekday(new Date());
     const dateRange=new Intl.DateTimeFormat('fi-FI',{day:'numeric',month:'short',year:'numeric'});
     return <section className="panel home-weekly-goals">
       <div className="panel-head"><div><span className="kicker">MAANANTAISTA SUNNUNTAIHIN · {dateRange.format(weekStart)} – {dateRange.format(weekDays[6])}</span><h2>Viikkotavoitteet</h2><p>Viikon edistyminen: {totalProgress}/{totalTarget} suoritusta · {completion}%</p></div><button className="text-btn" onClick={()=>setPage('weekly')}>Avaa kaikki →</button></div>
       <div className="progress-track" role="progressbar" aria-label="Viikon edistyminen" aria-valuemin="0" aria-valuemax={Math.max(1,totalTarget)} aria-valuenow={totalProgress}><i style={{width:`${completion}%`}}/></div>
       {activeItems.length? <div className="home-weekly-list">{activeItems.map(task=>{
         const progress=goalProgress(task,todayKeyValue),target=goalTarget(task),remaining=Math.max(0,target-progress);
         const scheduledToday=!task.days?.length||task.days.includes(todayWeekday);
         return <div className="home-weekly-goal" key={task.id} style={{'--goal-color':task.color||'#A8B5A0'}}>
           <span className="home-weekly-icon" aria-hidden="true">{task.icon||'✨'}</span>
           <div className="home-weekly-info"><div className="home-weekly-title"><b>{task.title||task.label}</b><span>{progress}/{target} kertaa</span></div>
             <div className="home-weekly-track" role="progressbar" aria-label={`${task.title||task.label}: ${progress}/${target}`} aria-valuemin="0" aria-valuemax={target} aria-valuenow={progress}><i style={{width:`${Math.min(100,Math.round(progress/target*100))}%`}}/></div>
             <small>{remaining?`${remaining} ${remaining===1?'kerta':'kertaa'} jäljellä`: 'Tavoite saavutettu ✨'}</small>
           </div>
           <div className="home-weekly-controls">
             <button className="icon-btn" onClick={()=>adjustTaskProgress(task,-1,todayKeyValue)} disabled={!progress} aria-label={`Peru ${task.title||task.label} -suoritus`}>−</button>
             <button className="icon-btn" onClick={()=>adjustTaskProgress(task,1,todayKeyValue)} disabled={progress>=target||!scheduledToday} aria-label={`Kirjaa ${task.title||task.label} tehdyksi`} title={!scheduledToday?'Tämä tavoite on suunniteltu toisille viikonpäiville':undefined}>＋</button>
           </div>
         </div>;
       })}</div>:<p className="home-weekly-empty">Lisää viikkoosi pieniä, sinulle sopivia tavoitteita. 🌱</p>}
       <div className="home-weekly-footer"><button className="secondary" onClick={()=>newTask('weekly')}>＋ Lisää viikkotavoite</button><button className="text-btn" onClick={()=>setPage('weekly')}>Viikkonäkymään →</button></div>
     </section>;
   }
   return <section className="panel weekly-goals-panel">
     <div className="panel-head"><div><span className="kicker">MAANANTAISTA SUNNUNTAIHIN</span><h2>{weekLabel}</h2><p>{totalProgress} / {totalTarget} suoritusta · {completion}% viikon tavoitteesta</p></div><div className="weekly-nav"><button className="secondary" onClick={()=>{setWeekOffset(offset=>offset-1);setWeeklySelectedDate(null)}} aria-label="Edellinen viikko">‹</button><button className="secondary" onClick={()=>{setWeekOffset(0);setWeeklySelectedDate(null)}} disabled={weekOffset===0}>Tämä viikko</button><button className="secondary" onClick={()=>{setWeekOffset(offset=>Math.min(0,offset+1));setWeeklySelectedDate(null)}} disabled={weekOffset===0} aria-label="Seuraava viikko">›</button></div></div>
     <div className="progress-track"><i style={{width:`${completion}%`}}/></div>
     <div className="weekly-day-grid">{weekDays.map((day,index)=>{const dayKey=todayKey(day),activityCount=items.reduce((sum,task)=>sum+Math.max(0,Number(task.activityByDate?.[dayKey])||0),0),legacyCompletions=db.history.filter(entry=>entry.date===dayKey&&items.some(task=>task.id===entry.id)).length,completedCount=Math.max(activityCount,legacyCompletions);return <button key={dayKey} className={`weekly-day ${selectedKey===dayKey?'selected':''} ${dayKey===today?'today':''}`} onClick={()=>setWeeklySelectedDate(dayKey)} aria-pressed={selectedKey===dayKey}><small>{['Ma','Ti','Ke','To','Pe','La','Su'][index]}</small><b>{day.getDate()}</b><span>{completedCount?`${completedCount} tehty`:'·'}</span></button>})}</div>
     <div className="selected-date weekly-selected-date"><h3>{fmt(new Date(`${selectedKey}T12:00:00`))}</h3><p className="muted">Tälle päivälle kirjattu eteneminen kuuluu valittuun viikkoon.</p><TaskList items={items} dateKey={selectedKey} canComplete={task=>!task.days?.length||task.days.includes(weekday(new Date(`${selectedKey}T12:00:00`)))}/></div>
     <div className="weekly-add-row"><span>Viikkotavoitteet näkyvät tässä erillään päivärutiineista.</span><button className="primary" onClick={newTask}>＋ Lisää viikkotavoite</button></div>
   </section>;
 }
 function FoodPage(){return <><section className="panel food-page-panel"><div className="panel-head"><div><span className="kicker">LEMPEÄÄ HUOLENPITOA</span><h2>Päivän ateriat</h2><p>Kirjaa ateriat ja seuraa edistymistä omassa tahdissasi.</p></div></div><FoodTracker meals={daily.meals||[]} mealGoals={db.mealGoals||[]} mealGoal={mealGoal} date={date} onAdd={addMeal} onRemove={removeMeal} onEditMeal={editMeal} onGoalChange={changeMealGoal} onAddGoal={newMealGoal} onEditGoal={editMealGoal} onToggleGoal={toggleMealGoal} onMoveGoal={moveMealGoal}/></section>{Routines()}</>}
 function PetPage(){
   const stages=[[1,'Vauva','Taso 1–2'],[3,'Kasvava ystävä','Taso 3–5'],[6,'Nuori seikkailija','Taso 6–9'],[10,'Aikuinen kumppani','Taso 10–19'],[20,'Metsän vartija','Taso 20+']];
   const selectedKey=getPetBaseKey(db.petSpecies);
   const selectedPet=petTypes.find(pet=>pet.key===selectedKey&&pet.selectable!==false)||petTypes[0];
   const selectedVariant=getPetVariant(db.petSpecies,db.petAppearances);
   const selectablePets=petTypes.filter(pet=>pet.selectable!==false);
   const selectPet=pet=>{
     const appearances={...(db.petAppearances||{})};
     if(!appearances[pet.key])appearances[pet.key]=pet.key===selectedKey?selectedVariant:getDefaultPetVariant(pet.key);
     persist({...db,petSpecies:pet.species,petAppearances:appearances});
   };
   const selectVariant=variant=>persist({...db,petAppearances:{...(db.petAppearances||{}),[selectedKey]:variant.id}});
   return <div className="pet-layout">
     <section className="panel pet-showcase">
       <span className="kicker">PARAS YSTÄVÄSI</span>
       <PetCard interactive/>
       <div className="pet-edit">
         <label>Lemmikin nimi<input defaultValue={db.petName} onBlur={e=>persist({...db,petName:e.target.value})}/></label>
         <label>Valittu laji<input value={selectedPet.name} readOnly/></label>
         <label>Kannustusviesti<input defaultValue={db.petMood} onBlur={e=>persist({...db,petMood:e.target.value})}/></label>
         <label>Lemmikin huone<select value={db.roomTheme||'moss'} onChange={e=>persist({...db,roomTheme:e.target.value})}><option value="moss">Sammalniitty</option><option value="dawn">Aamunkoitto</option><option value="evening">Iltahämärä</option></select></label>
       </div>
     </section>
     <section className="panel">
       <span className="kicker">KASVAMINEN</span><h2>Yhteinen matka</h2>
       <div className="stage-list">{stages.map(([threshold,name,range],i)=><div className={lvl>=threshold?'stage unlocked':'stage'} key={name}><span>{['🐣','🐱','🦊','🐻','✦'][i]}</span><div><b>{name}</b><small>{range}</small></div><strong>{lvl>=threshold?'✓':'🔒'}</strong></div>)}</div>
       <p className="muted">Lemmikki ei koskaan kuole, sairastu tai rankaise tauoista. Se kasvaa rinnallasi lempeästi.</p>
     </section>
     <section className="panel pet-selection-panel">
       <div className="panel-head"><div><span className="kicker">VALITSE MATKAKUMPPANISI</span><h2>Jokaisella ystävällä on oma luonteensa</h2><p>Valinta vaihtaa lemmikin ulkonäön, mutta säilyttää sen tason ja tavarat.</p></div><span className="pet-selected-badge">Valittu · {selectedPet.name}</span></div>
       <div className="pet-choice-grid">{selectablePets.map(pet=><button type="button" key={pet.species} className={`pet-choice ${selectedKey===pet.key?'selected':''}`} aria-pressed={selectedKey===pet.key} onClick={()=>selectPet(pet)}>
         <span className="pet-choice-art"><PetCharacter species={pet.species} variant={selectedKey===pet.key?selectedVariant:(db.petAppearances?.[pet.key]||getDefaultPetVariant(pet.key))} reaction={pet.key==='cockatiel'?'curious':'idle'} stage={petStageIndex}/></span>
         <span className="pet-choice-copy"><b>{pet.name}</b><small>{pet.personality}</small></span>
         <span className="pet-choice-state">{selectedKey===pet.key?'✓ Valittu':'Valitse'}</span>
       </button>)}</div>
       <div className="pet-coat-picker">
         <div className="pet-coat-heading"><div><span className="kicker">ULKONÄKÖ</span><h3>{selectedPet.name} · värimuunnokset</h3></div><p>Väri tallentuu tälle lajille, vaikka vaihtaisit matkakumppania.</p></div>
         <div className="pet-coat-options" role="group" aria-label={`${selectedPet.name} värivaihtoehdot`}>
           {(petVariants[selectedKey]||[]).map(variant=><button type="button" key={variant.id} className={`pet-coat-option ${selectedVariant===variant.id?'selected':''}`} aria-pressed={selectedVariant===variant.id} aria-label={`${selectedPet.name}: ${variant.name}`} title={variant.name} onClick={()=>selectVariant(variant)} style={{'--coat-swatch':variant.swatch,'--coat-light':variant.light,'--coat-mark':variant.markingColor||variant.dark}}>
             <span className={`pet-coat-swatch pattern-${variant.pattern||'solid'}`} aria-hidden="true"/>
             <span>{variant.name}</span>
           </button>)}
         </div>
       </div>
     </section>
   </div>;
 }
 function Shop(){let things=[['🌸','Kukkaseppele',20],['🎀','Pehmeä rusetti',30],['🧣','Villahuivi',40],['🍄','Sienihattu',50],['🧺','Piknikkori',60],['⭐','Tähtikoriste',80],['🪻','Laventelikoriste',100]];return <section className="panel"><div className="panel-head"><div><span className="kicker">PIENIÄ ILOJA</span><h2>Lemmikin putiikki</h2><p>Kolikot ovat palkintoja omasta edistymisestäsi.</p></div><span className="coin-badge">◈ {db.coins}</span></div><div className="shop-grid">{things.map(([icon,name,cost])=><div className="shop-card"><div className="shop-art">{icon}</div><b>{name}</b><small>{cost} kolikkoa</small>{db.accessories.includes(icon)?<button className={db.equipped===icon?'secondary':'primary'} onClick={()=>{persist({...db,equipped:icon});say('Asuste vaihdettu!')}}>{db.equipped===icon?'Käytössä':'Ota käyttöön'}</button>:<button className="primary" disabled={db.coins<cost} onClick={()=>{persist({...db,coins:db.coins-cost,accessories:[...db.accessories,icon],equipped:icon});say('Uusi asuste avattu! 🎀')}}>Osta</button>}</div>)}</div></section>}
 function Stats(){let week=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);let k=todayKey(d);return {d,n:db.history.filter(h=>h.date===k).length}});let max=Math.max(1,...week.map(x=>x.n));return <><section className="panel"><span className="kicker">PIENET ASKELEET KASAUTUVAT</span><h2>Edistymisesi</h2><div className="stats-big"><div><b>{db.xp}</b><small>XP yhteensä</small></div><div><b>{db.history.length}</b><small>Suoritusta</small></div><div><b>{lvl}</b><small>Nykyinen taso</small></div><div><b>{db.coins}</b><small>Kolikkoa</small></div></div></section><section className="panel"><h2>Viimeiset seitsemän päivää</h2><div className="bar-chart">{week.map(x=><div className="bar-col"><div className="bar-count">{x.n||''}</div><div className="bar-rail"><i style={{height:(x.n/max*100)+'%'}}/></div><small>{new Intl.DateTimeFormat('fi-FI',{weekday:'short'}).format(x.d)}</small></div>)}</div></section><section className="panel"><h2>Kategoriat</h2>{cats.map(c=>{let n=db.history.filter(h=>(h.category||db.tasks.find(t=>t.id===h.id)?.category)===c).length;return <div className="category-row"><span>{c}</span><b>{n}</b></div>})}</section></>}
 function Settings(){return <section className="panel"><span className="kicker">OMA SOVELLUS</span><h2>Asetukset ja tiedot</h2><div className="account-card"><span>Kirjautuneena</span><b>{user.email}</b><small>{saveStatus}</small></div><label className="settings-field">Nimi tai kutsumanimi<input defaultValue={db.settings.name} onBlur={e=>persist({...db,settings:{...db.settings,name:e.target.value}})} placeholder="Miten sinua kutsutaan?"/></label><div className="settings-actions"><button className="secondary" onClick={()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='lifequest-varmuuskopio.json';a.click()}}>Vie varmuuskopio (.json)</button><button className="danger" onClick={()=>{if(confirm('Nollataanko kaikki LIFEQUEST-tiedot?'))persist(empty())}}>Nollaa tiedot</button><button className="secondary" onClick={onLogout}>Kirjaudu ulos</button></div><p className="muted">Edistymisesi tallennetaan tälle käyttäjätilille Supabaseen. Paikallinen kopio auttaa väliaikaisesti, jos yhteys katkeaa.</p></section>}
 function CategoryCards(){const icons={'Päivärutiinit':'☀','Viikoittaiset tavoitteet':'▦','Ruoka ja ateriat':'🍐','Vedenjuonti':'💧','Opiskelu':'✎','Liikunta':'❋','Hyvinvointi':'☘','Itsestä huolehtiminen':'🌿','Omat tavoitteet':'✦','Oikeat lemmikit':'♧','Oma tavoite':'✦'};return <section className="category-cards" aria-label="Rutiinikategoriat">{cats.map(name=>{const count=db.tasks.filter(task=>task.category===name).length;return <button key={name} className={'category-card '+(category===name?'selected':'')} onClick={()=>name==='Viikoittaiset tavoitteet'?setPage('weekly'):setCategory(category===name?'Kaikki':name)}><span className="category-icon">{icons[name]}</span><span className="category-name">{name}</span><small>{count} {count===1?'tavoite':'tavoitetta'}</small><span className="category-arrow">↗</span></button>})}</section>}
 function DailyStats(){return <section className="daily-stats">{[[todayHistory.length,'Tehtävää valmiina tänään','✓'],[todayXp,'XP ansaittu tänään','✦'],[todayCoins,'Kolikkoa tänään','◈'],[streakDays,'Putki (päivää)','↗']].map(([value,label,icon])=><div className="daily-stat" key={label}><span>{icon}</span><b>{value}</b><small>{label}</small></div>)}</section>}
 function StudyOverview(){const subjects=db.tasks.filter(task=>task.category==='Opiskelu');return <section className="study-overview panel"><div><span className="kicker">KESKITTYMISEN POLKU</span><h2>Opiskele omaan tahtiisi</h2><p>Pienet, rauhalliset keskittymishetket vievät eteenpäin.</p></div><div className="subject-cards">{(subjects.length?subjects.slice(0,3):[{id:'empty-study',title:'Lisää ensimmäinen opiskelurutiinisi'}]).map(task=><div className="subject-card" key={task.id}><span>✎</span><b>{task.title}</b><small>{task.xp?`+${task.xp} XP per kerta`:'Opiskelun oma tila'}</small></div>)}</div></section>}
 function FitnessOverview(){const days=Array.from({length:7},(_,index)=>{const day=new Date();day.setDate(day.getDate()-6+index);const dayKey=todayKey(day);const count=db.history.filter(entry=>entry.date===dayKey&&(entry.category||db.tasks.find(task=>task.id===entry.id)?.category)==='Liikunta').length;return {day,dayKey,count}});const activeDays=days.filter(item=>item.count>0).length;return <section className="fitness-overview panel"><div><span className="kicker">LIIKE TUO HYVÄÄ OLOA</span><h2>Liiku omalla tavallasi</h2><p>{activeDays?`${activeDays} aktiivista päivää viimeisen viikon aikana.`:'Lepopäiväkin kuuluu hyvään rytmiin.'}</p></div><div className="fitness-week">{days.map(({day,dayKey,count})=><div key={dayKey} className={count?'active':''}><i>{count?'✦':'·'}</i><small>{new Intl.DateTimeFormat('fi-FI',{weekday:'short'}).format(day)}</small></div>)}</div></section>}
 function WellbeingPage(){return <><DailyCare daily={daily} date={date} mealGoals={db.mealGoals||[]} mealGoal={mealGoal} waterGoalConfig={db.waterGoalConfig} onWaterAdd={addWater} onWaterRemove={removeWater} onWaterGoalChange={changeWaterGoal} onWaterGoalEdit={editWaterGoal} onWaterGoalToggle={toggleWaterGoal} onWaterGoalAdd={newWaterGoal} onMealAdd={addMeal} onMealRemove={removeMeal} onMealEdit={editMeal} onMealGoalChange={changeMealGoal} onMealGoalAdd={newMealGoal} onMealGoalEdit={editMealGoal} onMealGoalToggle={toggleMealGoal} onMealGoalMove={moveMealGoal} onGoalToggle={toggleCareGoal} onGoalAdd={addCareGoal} onGoalRemove={id=>deleteTask(id,'care')} onGoalEdit={goal=>openEdit(goal,true)} onGoalActive={toggleCareGoalActive} onGoalMove={(goal,direction)=>moveGoal(goal.id,direction,daily.goals||[],true)} onGoalProgress={adjustCareGoalProgress} getGoalProgress={careGoalProgress}/>{Routines()}</>}
 function saveFocusTimer(focusTimer){
   const current=dbRef.current,currentTimer=normalizeFocusTimer(current.focusTimer),nextTimer=normalizeFocusTimer(focusTimer);
   if(currentTimer.status==='running'&&nextTimer.status==='running'&&currentTimer.phase===nextTimer.phase&&currentTimer.endsAt!==nextTimer.endsAt)return;
   persist({...current,focusTimer:{...nextTimer,updatedAt:Date.now()}});
 }
 function finishFocusPeriod(timer){
   const current=dbRef.current,currentTimer=normalizeFocusTimer(current.focusTimer);
   if(currentTimer.status!=='running'||currentTimer.endsAt!==timer.endsAt)return;
   const completedAt=new Date().toISOString(),finished={...finishFocusTimer(currentTimer),updatedAt:Date.now()};
   persist({...current,focusTimer:finished,focusSessions:timer.phase==='study'?[...(current.focusSessions||[]),{id:crypto.randomUUID(),date:todayKey(new Date()),completedAt}]:current.focusSessions||[]});
   say(timer.phase==='study'?'Opiskelujakso päättyi. Hieno keskittymishetki! ✨':'Tauko päättyi. Voit aloittaa uuden opiskelujakson.','proud');
 }
 function recordFocusSession(){const current=dbRef.current;persist({...current,focusSessions:[...(current.focusSessions||[]),{id:crypto.randomUUID(),date:today,completedAt:new Date().toISOString()}]});say('Hieno keskittymishetki! ✨','proud');}
 let content=page==='home'?<div className="home-page"><WelcomeBanner name={db.settings?.name||user.email.split('@')[0]} date={new Date()} completion={completion}/>{Dashboard()}<DailyStats/><WeeklyOverview history={db.history}/></div>:page==='calendar'?Calendar():page==='pet'?PetPage():page==='shop'?Shop():page==='stats'?Stats():page==='settings'?Settings():page==='routines'?<><CategoryCards/>{Routines()}</>:page==='weekly'?WeeklyGoals():page==='food'?FoodPage():page==='study'?<><StudyOverview/><FocusTimer completedSessions={(db.focusSessions||[]).length} onComplete={recordFocusSession} timerState={db.focusTimer} onTimerStateChange={saveFocusTimer}/>{Routines()}</>:page==='fitness'?<><FitnessOverview/>{Routines()}</>:page==='wellbeing'?WellbeingPage():Routines();
 if(!dbLoaded)return <div className="auth-shell"><div className="loading-card"><div className="brand">LIFEQUEST</div><p>Palautetaan omaa seikkailuasi…</p></div></div>;
 return <><header><div className="brand">LIFEQUEST<span>YOUR LIFE, YOUR QUEST</span></div><div className="top-pills"><span>✦ {db.xp} XP</span><span>◉ TASO {lvl}</span><span>◈ {db.coins}</span><button className="user-pill" title={saveStatus} onClick={()=>setPage('settings')}>👤 {user.email}</button></div></header><div className="shell"><aside className="sidebar">{nav.map(([id,ico,label,group],i)=><React.Fragment key={id}>{group&&<div className="nav-group">{group}</div>}<button type="button" className={page===id?'nav-active':''} aria-current={page===id?'page':undefined} onClick={()=>{setPage(id);setQuery('');setCategory('Kaikki')}}><span>{ico}</span>{label}</button></React.Fragment>)}<div className="sidebar-note">🌱<br/>Etene lempeästi.<br/>Oma tahtisi riittää.</div></aside><main><div className="page-heading"><div><span className="eyebrow">LIFEQUEST / {title.toUpperCase()}</span><h1>{title}</h1></div><div className="heading-date">{fmt(new Date())} · {saveStatus}</div></div>{content}</main></div>
 {modal&&<div className="modal-back" onMouseDown={e=>{if(e.target===e.currentTarget){setModal(false);setEditing(null)}}}><form className="task-modal" onSubmit={saveTask}>
   <span className="eyebrow">RAKENNA OMAA ARKEASI</span>
   <h2>{editing?.id?'Muokkaa tavoitetta':'Luo uusi tavoite'}</h2>
   <label>Tavoitteen nimi<input name="title" defaultValue={editing?.title||editing?.label||''} required maxLength="70" placeholder="Esim. Lue 15 minuuttia"/></label>
   <label>Kuvaus<textarea name="description" defaultValue={editing?.description||''} maxLength="240" rows="2" placeholder="Mitä haluat saavuttaa?"/></label>
   <div className="form-two">
     <label>Kategoria<select name="category" defaultValue={editing?.category||(category!=='Kaikki'?category:({study:'Opiskelu',fitness:'Liikunta',petcare:'Oikeat lemmikit',wellbeing:'Itsestä huolehtiminen',food:'Ruoka ja ateriat'}[page]||'Päivärutiinit'))}>{cats.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
     <label>Kuvake<input name="icon" defaultValue={editing?.icon||'✨'} maxLength="8"/></label>
   </div>
   <div className="form-two">
     <label>Väri<input className="goal-color-input" name="color" type="color" defaultValue={editing?.color||'#A8B5A0'}/></label>
     <label>Toistuvuus<select name="repeat" defaultValue={editing?.repeat||'daily'}><option value="daily">Päivittäin</option><option value="days">Valitut viikonpäivät</option><option value="weekly">Viikoittain</option><option value="once">Kertaluonteinen</option></select></label>
   </div>
   <div className="day-picker">{['Ma','Ti','Ke','To','Pe','La','Su'].map((day,index)=><label key={day}><input type="checkbox" name="days" value={index} defaultChecked={editing?.days?.includes(index)}/>{day}</label>)}</div>
   <div className="form-two">
     {editing?._scope!=='meal'&&<label>Tavoitemäärä (kertaa)<input name="goalAmount" type="number" min="1" max="100" defaultValue={editing?.goalAmount||1}/></label>}
     <label>Ajankohta<input name="time" defaultValue={editing?.time||''} placeholder="Aamu / 18:00"/></label>
   </div>
   <div className="form-two">
     <label>Muistutus<input name="reminder" type="time" defaultValue={editing?.reminder||''}/></label>
     <label>Kertaluonteisen tavoitteen päivämäärä<input name="date" type="date" defaultValue={editing?.date||today}/></label>
   </div>
   <div className="form-two">
     <label>XP-palkinto<input name="xp" type="number" min="0" max="1000" defaultValue={editing?.xp??10}/></label>
     <label>Kolikkopalkinto<input name="coins" type="number" min="0" max="1000" defaultValue={editing?.coins??Math.max(1,Math.floor((Number(editing?.xp)||10)/10))}/></label>
   </div>
   <label className="goal-active-field"><input name="active" type="checkbox" defaultChecked={editing?.active!==false}/> Tavoite käytössä</label>
   <div className="modal-actions">
     {editing?.id&&<button type="button" className="danger modal-delete" onClick={()=>deleteTask(editing.id,editing._scope)}>Poista tavoite</button>}
     <button type="button" className="secondary" onClick={()=>{setModal(false);setEditing(null)}}>Peruuta</button>
     <button className="primary">Tallenna tavoite</button>
   </div>
 </form></div>}
 {toast&&<div className="toast">{toast}</div>}</>;
}
function AuthPage(){
 const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e){
   e.preventDefault();setBusy(true);setError('');
   try{
     if(mode==='register'){
       const {error:authError}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}});
       if(authError)throw authError;
       setError('Tili luotu. Tarkista sähköpostisi vahvistaaksesi tilin, jos vahvistus on käytössä.');
     }else{
       const {error:authError}=await supabase.auth.signInWithPassword({email,password});
       if(authError)throw authError;
     }
   }catch(err){setError(err.message||'Kirjautuminen epäonnistui.');}
   finally{setBusy(false);}
 }
 return <div className="auth-shell"><div className="auth-card"><div className="brand auth-brand">LIFEQUEST<span>YOUR LIFE, YOUR QUEST</span></div><div className="auth-tabs"><button className={mode==='login'?'active':''} onClick={()=>{setMode('login');setError('')}}>Kirjaudu</button><button className={mode==='register'?'active':''} onClick={()=>{setMode('register');setError('')}}>Luo tili</button></div><h1>{mode==='login'?'Tervetuloa takaisin':'Aloita oma seikkailusi'}</h1><p>Pidä rutiinisi, lemmikkisi ja edistymisesi tallessa omassa tilissäsi.</p><form onSubmit={submit}><label>Sähköposti<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="nimi@example.com"/></label><label>Salasana<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength="6" autoComplete={mode==='login'?'current-password':'new-password'} placeholder="Vähintään 6 merkkiä"/></label>{error&&<div className={error.includes('luotu')?'auth-message success':'auth-message'}>{error}</div>}<button className="primary auth-submit" disabled={busy}>{busy?'Odota hetki…':mode==='login'?'Kirjaudu':'Luo tili'}</button></form></div></div>;
}

function App(){
 const [user,setUser]=useState(null),[authLoading,setAuthLoading]=useState(true);
 useEffect(()=>{
   if(!supabase)return;
   let mounted=true;
   supabase.auth.getSession().then(({data,error})=>{
     if(mounted){setUser(error?null:data.session?.user||null);setAuthLoading(false);}
   });
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
     if(mounted)setUser(session?.user||null);
   });
   return ()=>{mounted=false;subscription.unsubscribe()};
 },[]);
 async function logout(){
   await supabase.auth.signOut();
   setUser(null);
 }
 if(supabaseConfigError)return <div className="auth-shell"><div className="loading-card" role="alert"><div className="brand">LIFEQUEST</div><p>{supabaseConfigError}</p></div></div>;
 if(authLoading)return <div className="auth-shell"><div className="loading-card"><div className="brand">LIFEQUEST</div><p>Luetaan kirjautumistietoja…</p></div></div>;
 return user?<QuestApp user={user} onLogout={logout}/>:<AuthPage/>;
}

createRoot(document.getElementById('root')).render(<App/>);

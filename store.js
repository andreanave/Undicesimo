import {supabaseConfig} from './config.js'
import {demo} from './engine.mjs'
export const local=!supabaseConfig
// Mantieni separati i vecchi esperimenti con profili fittizi.
const key='undicesimo-rosa-v1'
export const state=local?JSON.parse(localStorage.getItem(key))||demo():{data:{},responses:{},members:{},requests:{},votes:{}}
let db,refresh,lastRead=0,previous=''
async function rpc(action,payload={}){
 const {data,error}=await db.rpc('calcetto',{action,payload})
 if(error)throw Error(error.message)
 return data
}
async function load(){
 const seq=++lastRead
 const data=await rpc('read')
 if(seq!==lastRead)return
 const json=JSON.stringify(data)
 if(json===previous)return
 previous=json
 Object.assign(state,data)
 refresh()
}
async function change(action,payload){
 try{await rpc(action,payload)}finally{await load()}
}
export async function connect(render,fail){
 refresh=render
 if(local)return render()
 const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.49.4')
 db=createClient(supabaseConfig.url,supabaseConfig.key,{auth:{flowType:'pkce'}})
 const {data,error}=await db.auth.getSession()
 if(error)throw error
 if(!data.session){state.gate='login';return render()}
 const match=sessionStorage.getItem('match')
 if(match){sessionStorage.removeItem('match');location.hash=match}
 await load()
 const sync=()=>{if(!document.hidden)load().catch(fail)}
 setInterval(sync,15000)
 document.addEventListener('visibilitychange',sync)
 db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')location.reload()})
}
export async function login(){
 sessionStorage.setItem('match',location.hash)
 const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}})
 if(error)throw error
}
export async function logout(){await db.auth.signOut({scope:'local'});location.reload()}
export async function write(path,value){
 const bits=path.split('/')
 if(!local){
  const [type,mid,pid]=bits
  return change({responses:'reply',votes:'vote',requests:'request'}[type],{mid,pid,value})
 }
 const last=bits.pop()
 let parent=state
 for(const x of bits)parent=parent[x]??={}
 parent[last]=value
 localStorage.setItem(key,JSON.stringify(state))
 refresh()
}
export async function updateData(fn){
 const copy=structuredClone(state.data)
 copy.players??={};copy.matches??={}
 fn(copy)
 if(local)return write('data',copy)
 await change('save',{data:copy,revision:state.revision})
}
export async function authorize(uid,id){await change('allow',{uid,pid:id})}
export async function closeVote(mid){
 if(!local)return change('close',{mid})
 await updateData(d=>{
  const g=d.matches[mid]
  g.tally=Object.fromEntries(Object.keys(g.eligible).map(id=>[id,0]))
  Object.values(state.votes[mid]||{}).forEach(id=>g.tally[id]++)
 })
}
export function reset(blank){
 const fresh=demo()
 if(blank)Object.assign(fresh,{data:{},responses:{},me:null})
 localStorage.setItem(key,JSON.stringify(fresh))
 location.reload()
}

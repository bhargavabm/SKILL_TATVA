// Supabase Edge Function. Only an admin session can request a reply.
const env=(name:string)=>Deno.env.get(name) || "";
const url=env("SUPABASE_URL");
Deno.serve(async req=>{
 const headers={"Access-Control-Allow-Origin":env("STORE_ORIGIN"),"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"OPTIONS, POST","Vary":"Origin"};
 const result=(status:number,message:string)=>Response.json({message},{status,headers});
 if(!env("STORE_ORIGIN")||req.headers.get("origin")!==env("STORE_ORIGIN"))return result(403,"Origin denied");
 if(req.method==="OPTIONS")return new Response("ok",{headers});
 if(req.method!=="POST")return result(405,"POST only");
 try{
  const authorization=req.headers.get("authorization")||"";
  if(!authorization.startsWith("Bearer "))return result(401,"Sign in");
  const admin=await fetch(url+"/rest/v1/rpc/ry8_admin",{method:"POST",headers:{authorization,apikey:env("SUPABASE_ANON_KEY"),"Content-Type":"application/json"},body:"{}"});
  if(!admin.ok||await admin.json()!==true)return result(403,"Admin required");
  const {id,subject,message}=await req.json();
  if(typeof id!=="string"||!/^[0-9a-f-]{36}$/i.test(id)||typeof subject!=="string"||typeof message!=="string"||!subject.trim()||/[\r\n]/.test(subject)||subject.length>180||!message.trim()||message.length>5000)return result(400,"Check reply");
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const privileged={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
  const lookup=await fetch(url+"/rest/v1/ry8_tickets?select=email&id=eq."+id,{headers:privileged});
  if(!lookup.ok)return result(502,"Lookup failed");
  const [ticket]=await lookup.json();
  if(!ticket)return result(404,"Unknown enquiry");
  if(!env("RESEND_API_KEY")||!env("REPLY_FROM"))return result(503,"Configure mail");
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify([id,subject,message])));
  const once=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
  const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env("RESEND_API_KEY"),"Content-Type":"application/json","Idempotency-Key":once},body:JSON.stringify({from:env("REPLY_FROM"),to:[ticket.email],subject,text:message})});
  if(!sent.ok)return result(502,"Provider error");
  const provider=(await sent.json()).id;
  const saved=await fetch(url+"/rest/v1/rpc/ry8_record_reply",{method:"POST",headers:privileged,body:JSON.stringify({ticket:id,title:subject,body:message,provider})});
  return saved.ok?result(200,"Accepted"):result(502,"Provider accepted. History update failed.");
 }catch{return result(502,"Reply could not be confirmed")}
});

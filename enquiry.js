(()=>{
 const S=Shop,{$,api}=S,form=$('enquiry'),name=$('customer'),email=$('contactEmail'),org=$('institution'),status=$('enquiryStatus');
 let edited=false,previous;
 $('changeName').onclick=()=>{edited=true;name.readOnly=false;$('changeName').hidden=true;name.focus();name.select()};
 name.oninput=()=>edited=true;
 S.fill=(user,record,reset)=>{
  if(reset&&previous){form.reset();status.textContent='';edited=false}
  previous=user?.id;
  if(!edited){
   name.value=record?.full_name||user?.user_metadata?.full_name||user?.user_metadata?.name||'';
   name.readOnly=!!name.value;$('changeName').hidden=!name.readOnly
  }
  if(!email.value)email.value=user?.email||'';
  if(!org.value)org.value=record?.institution||''
 };
 form.onsubmit=async e=>{
  e.preventDefault();const submit=form.querySelector('.btn');
  const number=$('dialCode').value+$('contactNumber').value.replace(/[ ()-]/g,'');
  if(!/^\+[1-9]\d{6,14}$/.test(number)){status.textContent='Check the country code and phone number.';return}
  const data={institution:org.value.trim(),customer:name.value.trim(),email:email.value.trim(),phone:number,requirements:$('requirements').value.trim()};
  if(Object.values(data).some(x=>!x)){status.textContent='Complete all fields.';return}
  submit.disabled=true;status.textContent='Submitting…';
  try{
   const id=await api('enquire',data);
   status.textContent=(previewMode?'Saved in this demo only. ':'Enquiry received. ')+'Reference ENQ-'+id.slice(0,8).toUpperCase();
   $('requirements').value=''
  }catch(e){status.textContent='Submission not confirmed. '+e.message}finally{submit.disabled=false}
 }
})();

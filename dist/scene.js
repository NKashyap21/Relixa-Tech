document.querySelector('#brief').addEventListener('submit',event=>{
  event.preventDefault();
  const notes=document.querySelector('#notes');
  if(!notes.value.trim()) { notes.setCustomValidity('Add a few project details.'); notes.reportValidity(); return; }
  const content=['RELIXA LOGISTICS','Project brief','','Project focus',document.querySelector('#service').value,'','Project details',notes.value.trim()].join('\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url; link.download='relixa-logistics-project-brief.txt'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  document.querySelector('#status').textContent='Your project brief is ready to save.';
});
document.querySelector('#notes').addEventListener('input',event=>event.target.setCustomValidity(''));

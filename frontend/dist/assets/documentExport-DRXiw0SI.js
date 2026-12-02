const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-wCjUCyrh.js","assets/index-BadtyfdR.js","assets/index-BCSc9ax4.css"])))=>i.map(i=>d[i]);
import{sn as e,t}from"./index-BadtyfdR.js";var n=/(oklch|oklab|lch|lab|color-mix|color)\s*\(/i;function r(e,t){let n=URL.createObjectURL(e),r=document.createElement(`a`);r.href=n,r.download=t,r.click(),URL.revokeObjectURL(n)}function i(t){return e(t)}function a(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function o(e){let t=e.replace(`#`,``);return/^[0-9a-f]{6}$/i.test(t)?[Number.parseInt(t.slice(0,2),16),Number.parseInt(t.slice(2,4),16),Number.parseInt(t.slice(4,6),16)]:[15,23,42]}function s(e){if(!e)return`—`;let t=new Date(e);return Number.isNaN(t.getTime())?String(e).slice(0,10):t.toLocaleDateString(`en-GB`,{day:`2-digit`,month:`short`,year:`numeric`})}function c(e){let t=[`th`,`st`,`nd`,`rd`],n=e%100;return t[(n-20)%10]||t[n]||t[0]}function l(e){let{classPosition:t,classStrength:n}=e;return t?`${t}${c(t)} / ${n??`—`}`:`—`}function u(e){return new Promise(t=>{let n=new Image;n.crossOrigin=`anonymous`,n.onload=()=>t(n),n.onerror=()=>t(null),n.src=e})}function d(){let e=document.createElement(`canvas`).getContext(`2d`);return(t,r)=>{if(!t||t===`transparent`||t===`rgba(0, 0, 0, 0)`)return r;if(!n.test(t))return t;if(!e)return r;try{e.fillStyle=`#000000`,e.fillStyle=t;let i=String(e.fillStyle);return!i||n.test(i)?r:i}catch{return r}}}function f(e,t){let r=d(),i=[e,...Array.from(e.querySelectorAll(`*`))],a=[t,...Array.from(t.querySelectorAll(`*`))],o=Math.min(i.length,a.length);for(let e=0;e<o;e+=1){let t=i[e],o=a[e];if(!(t instanceof HTMLElement)||!(o instanceof HTMLElement))continue;let s=window.getComputedStyle(t),c=r(s.color,`#0f172a`),l=r(s.backgroundColor,`transparent`);o.style.color=c,l&&l!==`rgba(0, 0, 0, 0)`&&(o.style.backgroundColor=l),o.style.borderTopColor=r(s.borderTopColor,`#cbd5e1`),o.style.borderRightColor=r(s.borderRightColor,`#cbd5e1`),o.style.borderBottomColor=r(s.borderBottomColor,`#cbd5e1`),o.style.borderLeftColor=r(s.borderLeftColor,`#cbd5e1`),o.style.outlineColor=r(s.outlineColor,`transparent`),s.backgroundImage&&s.backgroundImage!==`none`&&n.test(s.backgroundImage)&&(o.style.backgroundImage=`none`,o.style.backgroundColor=r(s.backgroundColor,`#0f172a`)),s.boxShadow&&n.test(s.boxShadow)&&(o.style.boxShadow=`none`),o.style.visibility=`visible`,o.style.opacity=`1`}}function p(e){if(e&&!document.getElementById(e))throw Error(`Document preview not found`);window.print()}async function m(e){let{default:n}=await t(async()=>{let{default:e}=await import(`./html2canvas-pro.esm-DT-pmG5n.js`);return{default:e}},[]);return n(e,{scale:2,useCORS:!0,allowTaint:!0,backgroundColor:`#ffffff`,logging:!1,foreignObjectRendering:!1,onclone:(t,n)=>{let r=n;f(e,r),r.querySelectorAll(`[data-export-ignore]`).forEach(e=>e.remove())}})}async function h(e,t,n){let r=e.internal.pageSize.getWidth(),i=e.internal.pageSize.getHeight(),a=r-16,o=t.height*a/t.width,s=t.toDataURL(`image/jpeg`,.95);n&&e.addPage();let c=o,l=8;for(e.addImage(s,`JPEG`,8,l,a,o),c-=i-16;c>0;)l=8-(o-c),e.addPage(),e.addImage(s,`JPEG`,8,l,a,o),c-=i-16}async function g(e,n,r){if(!e.length)throw Error(`No result card to export`);let{jsPDF:i}=await t(async()=>{let{jsPDF:e}=await import(`./jspdf.es.min-wCjUCyrh.js`);return{jsPDF:e}},__vite__mapDeps([0,1,2])),a=new i({orientation:`portrait`,unit:`mm`,format:`a4`});for(let t=0;t<e.length;t+=1)t>0&&a.addPage(),await _(a,e[t],r);a.save(n.endsWith(`.pdf`)?n:`${n}.pdf`)}async function _(e,t,n){let{school:r,exam:a,student:c,summary:d,lines:f}=t,p=e.internal.pageSize.getWidth(),m=p-24,h=12,g=n?.text??`#0f172a`,_=`#64748b`,v=`#cbd5e1`,y=o(n?.primary??`#0f172a`),b=o(n?.tableHead??`#f1f5f9`);e.setFillColor(...y),e.rect(0,0,p,4,`F`),h=10;let x=n?.showLogo===!1?null:i(r?.logoUrl),S=n?.showStudentPhoto===!1?null:i(c.photoUrl),[C,w]=await Promise.all([x?u(x):Promise.resolve(null),S?u(S):Promise.resolve(null)]);if(C)try{e.addImage(C,`JPEG`,12,h,22,22)}catch{}else e.setDrawColor(v),e.roundedRect(12,h,22,22,2,2,`S`),e.setFont(`helvetica`,`bold`),e.setFontSize(14),e.setTextColor(g),e.text((r?.name??`S`).charAt(0),23,h+13,{align:`center`});let T=p-12-18;if(w)try{e.addImage(w,`JPEG`,T,h,18,22)}catch{}else e.setDrawColor(v),e.roundedRect(T,h,18,22,1,1,`S`);let E=T-40-4;e.setFont(`helvetica`,`bold`),e.setFontSize(16),e.setTextColor(g),e.text(r?.name??`School Name`,40,h+7,{maxWidth:E}),e.setFont(`helvetica`,`normal`),e.setFontSize(8),e.setTextColor(_),r?.address&&e.text(r.address,40,h+12,{maxWidth:E});let D=[r?.phone,r?.email].filter(Boolean).join(` · `);D&&e.text(D,40,h+17,{maxWidth:E}),h+=28,e.setDrawColor(g),e.setLineWidth(.5),e.line(12,h,p-12,h),h+=8,e.setFont(`helvetica`,`bold`),e.setFontSize(9),e.setTextColor(_),e.text(`ACADEMIC RESULT CARD`,p/2,h,{align:`center`}),h+=6,e.setFontSize(14),e.setTextColor(g),e.text(a.name,p/2,h,{align:`center`}),h+=5,e.setFont(`helvetica`,`normal`),e.setFontSize(8),e.setTextColor(_),e.text(`Session ${a.academicYear??c.academicYear??`—`} · ${s(a.startDate)}${a.endDate?` — ${s(a.endDate)}`:``}`,p/2,h,{align:`center`}),h+=8;let O=[[`Name`,c.name],[`Father Name`,c.fatherName??`—`],[`Roll No`,c.rollNo??`—`],[`Class`,c.className||`—`],[`Section`,c.sectionName??`—`],[`Percentage`,`${d.overallPercent}%`],[`Grade`,d.grade],[`Class Position`,l(t)]],k=h,A=8+Math.ceil(O.length/2)*7+4;e.setDrawColor(v),e.setLineWidth(.3),e.roundedRect(12,k,m,A,2,2,`S`),e.setFillColor(...y),e.rect(12,k,m,7,`F`),e.setFont(`helvetica`,`bold`),e.setFontSize(8),e.setTextColor(`#ffffff`),e.text(`STUDENT PARTICULARS`,15,k+4.8);let j=k+12,M=m/2;O.forEach(([t,n],r)=>{let i=r%2,a=Math.floor(r/2),o=15+i*M,s=j+a*7;e.setFont(`helvetica`,`normal`),e.setFontSize(8),e.setTextColor(_),e.text(`${t}:`,o,s),e.setFont(`helvetica`,`bold`),e.setTextColor(g),e.text(String(n),o+28,s,{maxWidth:M-32})}),h=k+A+6;let N=h;e.setFillColor(...y),e.rect(12,N,m,7,`F`),e.setFont(`helvetica`,`bold`),e.setFontSize(8),e.setTextColor(`#ffffff`),e.text(`SUBJECT-WISE MARKS`,15,N+4.8),h=N+7;let P=[{key:`#`,w:8},{key:`Subject`,w:52},{key:`Max`,w:14},{key:`Pass`,w:14},{key:`Obt.`,w:16},{key:`%`,w:14},{key:`Grade`,w:14},{key:`Status`,w:m-8-52-14-14-16-14-14}];e.setFillColor(...b),e.rect(12,h,m,7,`F`),e.setDrawColor(v),e.rect(12,h,m,7,`S`),e.setFont(`helvetica`,`bold`),e.setFontSize(7.5),e.setTextColor(g);let F=12;P.forEach(t=>{let n=[`Max`,`Pass`,`Obt.`,`%`].includes(t.key)?`right`:`left`,r=n===`right`?F+t.w-2:F+2;e.text(t.key,r,h+4.6,{align:n===`right`?`right`:`left`}),F+=t.w}),h+=7;let I=(t,n)=>{h+7>e.internal.pageSize.getHeight()-28&&(e.addPage(),h=12),n?.fill&&(e.setFillColor(...n.fill),e.rect(12,h,m,7,`F`)),e.setDrawColor(v),e.rect(12,h,m,7,`S`),e.setFont(`helvetica`,n?.bold?`bold`:`normal`),e.setFontSize(7.5),e.setTextColor(g);let r=12;t.forEach((t,n)=>{let i=P[n],a=[2,3,4,5].includes(n)?`right`:`left`,o=a===`right`?r+i.w-2:r+2;e.text(String(t??`—`),o,h+4.6,{align:a===`right`?`right`:`left`,maxWidth:i.w-3}),r+=i.w}),h+=7};f.length===0?I([``,`No subjects scheduled`,``,``,``,``,``,``]):f.forEach((e,t)=>{I([String(t+1),e.subjectName+(e.subjectCode?` (${e.subjectCode})`:``),String(e.maxMarks),String(e.passMarks),e.isAbsent?`Absent`:String(e.obtainedMarks??`—`),e.percent==null?`—`:String(e.percent),e.grade??`—`,e.status])}),I([``,`Total`,String(d.totalMax),``,String(d.totalObtained),String(d.overallPercent),d.grade,d.overallStatus],{bold:!0,fill:[248,250,252]}),h=Math.max(h+18,e.internal.pageSize.getHeight()-30),e.setDrawColor(100),e.setFont(`helvetica`,`normal`),e.setFontSize(8),e.setTextColor(g);let L=m/3;[`Class Teacher`,`Controller Exams`,`Principal`].forEach((t,n)=>{let r=12+n*L+8;e.line(r,h,r+L-16,h),e.text(t,r+(L-16)/2,h+5,{align:`center`})}),t.issuedAt&&(e.setFontSize(7),e.setTextColor(_),e.text(`Issued on ${s(t.issuedAt)} · Computer-generated result card`,p/2,e.internal.pageSize.getHeight()-8,{align:`center`}))}function v(e){let{school:t,exam:n,student:r,summary:o,lines:c}=e,u=i(t?.logoUrl),d=i(r.photoUrl),f=c.map((e,t)=>`
      <tr>
        <td>${t+1}</td>
        <td><strong>${a(e.subjectName)}</strong>${e.subjectCode?` <span style="color:#94a3b8">(${a(e.subjectCode)})</span>`:``}</td>
        <td style="text-align:right">${e.maxMarks}</td>
        <td style="text-align:right">${e.passMarks}</td>
        <td style="text-align:right"><strong>${e.isAbsent?`Absent`:e.obtainedMarks??`—`}</strong></td>
        <td style="text-align:right">${e.percent??`—`}</td>
        <td><strong>${a(e.grade??`—`)}</strong></td>
        <td>${a(e.status)}</td>
      </tr>`).join(``);return`
  <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;max-width:800px;margin:0 auto;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;background:#fff">
    <div style="height:6px;background:#0f172a"></div>
    <div style="padding:20px">
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        <tr>
          <td style="width:80px;vertical-align:top">
            ${u?`<img src="${a(u)}" width="72" height="72" style="object-fit:contain;border:1px solid #e2e8f0;border-radius:8px" />`:`<div style="width:72px;height:72px;border:1px solid #e2e8f0;border-radius:8px;text-align:center;line-height:72px;font-size:24px;font-weight:bold;color:#94a3b8">${a((t?.name??`S`).charAt(0))}</div>`}
          </td>
          <td style="text-align:center;padding:0 12px">
            <div style="font-size:22px;font-weight:700">${a(t?.name??`School Name`)}</div>
            <div style="font-size:12px;color:#64748b;margin-top:4px">${a(t?.address??``)}</div>
            <div style="font-size:11px;color:#94a3b8">${a([t?.phone,t?.email].filter(Boolean).join(` · `))}</div>
          </td>
          <td style="width:70px;vertical-align:top;text-align:right">
            ${d?`<img src="${a(d)}" width="64" height="80" style="object-fit:cover;border:1px solid #cbd5e1;border-radius:6px" />`:`<div style="width:64px;height:80px;border:1px solid #cbd5e1;border-radius:6px;text-align:center;line-height:80px;font-weight:bold;color:#94a3b8">${a(r.name.charAt(0))}</div>`}
          </td>
        </tr>
      </table>

      <div style="text-align:center;margin:12px 0 18px">
        <div style="font-size:11px;letter-spacing:2px;color:#64748b;font-weight:700;text-transform:uppercase">Academic Result Card</div>
        <div style="font-size:18px;font-weight:700;margin-top:4px">${a(n.name)}</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px">
          Session ${a(String(n.academicYear??r.academicYear??`—`))}
          · ${a(s(n.startDate))}
          ${n.endDate?` — ${a(s(n.endDate))}`:``}
        </div>
      </div>

      <div style="border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;margin-bottom:16px">
        <div style="background:#0f172a;color:#fff;padding:8px 12px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Student Particulars</div>
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <tr>
            <td style="padding:8px 12px;width:50%"><span style="color:#64748b">Name:</span> <strong>${a(r.name)}</strong></td>
            <td style="padding:8px 12px"><span style="color:#64748b">Father Name:</span> <strong>${a(r.fatherName??`—`)}</strong></td>
          </tr>
          <tr>
            <td style="padding:8px 12px"><span style="color:#64748b">Roll No:</span> <strong>${a(r.rollNo??`—`)}</strong></td>
            <td style="padding:8px 12px"><span style="color:#64748b">Class:</span> <strong>${a(r.className||`—`)}</strong></td>
          </tr>
          <tr>
            <td style="padding:8px 12px"><span style="color:#64748b">Section:</span> <strong>${a(r.sectionName??`—`)}</strong></td>
            <td style="padding:8px 12px"><span style="color:#64748b">Percentage:</span> <strong>${o.overallPercent}%</strong></td>
          </tr>
          <tr>
            <td style="padding:8px 12px"><span style="color:#64748b">Grade:</span> <strong>${a(o.grade)}</strong></td>
            <td style="padding:8px 12px"><span style="color:#64748b">Class Position:</span> <strong>${a(l(e))}</strong></td>
          </tr>
        </table>
      </div>

      <div style="border:1px solid #cbd5e1;border-radius:10px;overflow:hidden">
        <div style="background:#0f172a;color:#fff;padding:8px 12px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Subject-wise Marks</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr style="background:#f1f5f9;text-align:left">
              <th style="padding:8px;border-bottom:1px solid #e2e8f0">#</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0">Subject</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">Max</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">Pass</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">Obtained</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">%</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0">Grade</th>
              <th style="padding:8px;border-bottom:1px solid #e2e8f0">Status</th>
            </tr>
          </thead>
          <tbody>
            ${f||`<tr><td colspan="8" style="padding:16px;text-align:center;color:#94a3b8">No subjects scheduled</td></tr>`}
            <tr style="background:#f8fafc;font-weight:700;border-top:2px solid #0f172a">
              <td style="padding:8px" colspan="2">Total</td>
              <td style="padding:8px;text-align:right">${o.totalMax}</td>
              <td style="padding:8px"></td>
              <td style="padding:8px;text-align:right">${o.totalObtained}</td>
              <td style="padding:8px;text-align:right">${o.overallPercent}</td>
              <td style="padding:8px">${a(o.grade)}</td>
              <td style="padding:8px">${a(o.overallStatus)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <table style="width:100%;margin-top:40px;text-align:center;font-size:12px;color:#475569">
        <tr>
          <td style="width:33%;border-top:1px solid #94a3b8;padding-top:8px">Class Teacher</td>
          <td style="width:33%;border-top:1px solid #94a3b8;padding-top:8px">Controller Exams</td>
          <td style="width:33%;border-top:1px solid #94a3b8;padding-top:8px">Principal</td>
        </tr>
      </table>
    </div>
  </div>`}function y(e,t){let n=e.map(e=>v(e)).join(`<br style="page-break-after:always" />`),i=`<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${a(t)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; }
    table { border-collapse: collapse; }
    th, td { border: 1px solid #e2e8f0; }
  </style>
</head>
<body>${n}</body>
</html>`;r(new Blob([`﻿`,i],{type:`application/msword`}),t.endsWith(`.doc`)?t:`${t}.doc`)}async function b(e,n){let{jsPDF:r}=await t(async()=>{let{jsPDF:e}=await import(`./jspdf.es.min-wCjUCyrh.js`);return{jsPDF:e}},__vite__mapDeps([0,1,2])),i=new r({orientation:`portrait`,unit:`mm`,format:`a4`}),a=Array.from(e.querySelectorAll(`.result-card-document, .date-sheet-document, .student-id-card-face, .admission-letter-document`)),o=a.length>0?a:[e];for(let e=0;e<o.length;e+=1)await h(i,await m(o[e]),e>0);i.save(n.endsWith(`.pdf`)?n:`${n}.pdf`)}function x(e,t){let n=e.cloneNode(!0),i=d();n.querySelectorAll(`.print\\:hidden, [data-export-ignore]`).forEach(e=>e.remove());let o=[e,...Array.from(e.querySelectorAll(`*`))],s=[n,...Array.from(n.querySelectorAll(`*`))];o.length===s.length&&o.forEach((e,t)=>{let n=s[t];if(!(e instanceof HTMLElement)||!(n instanceof HTMLElement))return;let r=window.getComputedStyle(e),a=i(r.color,`#0f172a`),o=i(r.backgroundColor,`#ffffff`);n.setAttribute(`style`,[`color:${a}`,o&&o!==`rgba(0, 0, 0, 0)`?`background-color:${o}`:``,`font-size:${r.fontSize}`,`font-weight:${r.fontWeight}`,`text-align:${r.textAlign}`,`padding:${r.padding}`].filter(Boolean).join(`;`))});let c=`<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><title>${a(t)}</title>
<style>
@page { size: A4; margin: 12mm; }
body { font-family: Arial, Helvetica, sans-serif; font-size: 11pt; color: #0f172a; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #cbd5e1; padding: 6px 8px; }
img { max-width: 90px; height: auto; }
</style></head>
<body>${n.innerHTML}</body></html>`;r(new Blob([`﻿`,c],{type:`application/msword`}),t.endsWith(`.doc`)?t:`${t}.doc`)}async function S(e,t){if(e===`print`){p(t.elementId);return}let n=t.design?.resultCardLayout===`report-card`||!t.design?.resultCardLayout;if(t.resultCards&&t.resultCards.length>0&&!n){if(e===`pdf`){await g(t.resultCards,t.filename,t.design);return}y(t.resultCards,t.filename);return}let r=document.getElementById(t.elementId);if(!r)throw Error(`Document preview not found. Generate the document first.`);e===`pdf`?await b(r,t.filename):x(r,t.filename)}export{S as t};
import{$t as e,Gt as t,S as n,cn as r,dn as i,ln as a,pt as o,r as s,sn as c,x as l}from"./index-BadtyfdR.js";import{i as u,n as d,r as f,t as p}from"./StudentIdCard-Ds9oe_k8.js";import{a as m}from"./ClassApi-3ivALZdp.js";import{s as h}from"./studentApi-DBTLv9Wx.js";var g=i(a()),_=e();function v(e){return c(e)}var y=`h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/15`;function b(){let{data:e}=t(),{data:i=[],isLoading:a}=m(),[c,b]=(0,g.useState)(``),[x,S]=(0,g.useState)(``),[C,w]=(0,g.useState)(null),[T,E]=(0,g.useState)(!0),[D,O]=(0,g.useState)(!1),[k,A]=(0,g.useState)(()=>u(e));(0,g.useEffect)(()=>{!c&&i.length>0&&b(i[0].id)},[i,c]),(0,g.useEffect)(()=>{e&&A(t=>({...t,schoolName:t.schoolName===`School Name`?e.name||`School Name`:t.schoolName,schoolSubtitle:t.schoolSubtitle===`Main Campus`?e.address?.split(`,`)[0]?.trim()||`Excellence in Education`:t.schoolSubtitle,schoolLogoUrl:t.schoolLogoUrl||v(e.logoUrl),schoolAddress:t.schoolAddress===`Main Campus, Pakistan`?e.address||``:t.schoolAddress,schoolPhone:t.schoolPhone===`+92 300 1234567`?e.phone||``:t.schoolPhone,schoolEmail:t.schoolEmail===`info@school.edu.pk`?e.email||``:t.schoolEmail}))},[e]);let j=(0,g.useMemo)(()=>i.find(e=>e.id===c)??null,[i,c]),{data:M,isFetching:N}=h({classId:c||void 0,sectionId:x||void 0,status:`ACTIVE`,limit:100},{skip:!c}),P=(0,g.useMemo)(()=>M?.students??[],[M?.students]);(0,g.useEffect)(()=>{P.length===0?w(null):C&&P.some(e=>e.id===C)||w(P[0].id)},[P,C]);let F=(0,g.useMemo)(()=>P.find(e=>e.id===C)??P[0]??null,[P,C]),I=(0,g.useMemo)(()=>F?P.findIndex(e=>e.id===F.id):-1,[F,P]),L=e=>{let t=e.enrollments?.[0],n=e.parents?.find(e=>e.parent?.type===`FATHER`)?.parent??e.parents?.[0]?.parent,r=t?.class?.className?t.section?.sectionName?`${t.class.className} - ${t.section.sectionName}`:t.class.className:k.className;return{...k,studentName:e.name||`Student Name`,studentId:e.registrationNo||e.id,dateOfBirth:e.dateOfBirth?new Date(e.dateOfBirth).toLocaleDateString(`en-GB`,{day:`2-digit`,month:`2-digit`,year:`numeric`}):`—`,homeAddress:e.address||(e.city?`${e.city}, ${e.province||``}`:k.homeAddress),className:r,rollNo:t?.rollNo||`—`,bloodGroup:e.bloodGroup||`—`,phone:e.contactPhone||e.emergencyPhone||k.phone,academicSession:t?.academicYear||k.academicSession||`2025-2026`,photoUrl:v(e.photoUrl)||null,emergencyContactName:n?.name||`Parent / Guardian`,emergencyPhone:e.emergencyPhone||n?.mobileNo||k.emergencyPhone,qrCodeText:`ID:${e.registrationNo||e.id}|${e.name}|${k.schoolName}`}};return(0,_.jsxs)(`div`,{className:`w-full min-w-0 pb-12 ${D?`print-batch-mode`:`print-single-mode`}`,children:[(0,_.jsx)(`style`,{jsx:!0,global:!0,children:`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          html,
          body {
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          .print-single-mode #student-id-card-print-area,
          .print-single-mode #student-id-card-print-area * {
            visibility: visible !important;
          }
          .print-batch-mode #batch-id-cards-print-area,
          .print-batch-mode #batch-id-cards-print-area * {
            visibility: visible !important;
          }
          .print-batch-mode #student-id-card-print-area {
            display: none !important;
          }
          #batch-id-cards-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            display: block !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .batch-print-grid {
            display: grid !important;
            grid-template-columns: repeat(2, 85.6mm) !important;
            column-gap: 8mm !important;
            row-gap: 8mm !important;
            justify-content: center !important;
            align-content: start !important;
          }
          .batch-card-unit {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            width: 85.6mm !important;
          }
          .batch-card-unit .student-id-card-face {
            width: 85.6mm !important;
            max-width: 85.6mm !important;
            height: 54mm !important;
            max-height: 54mm !important;
            aspect-ratio: 85.6 / 54 !important;
            box-shadow: none !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}),(0,_.jsxs)(`div`,{className:`mx-auto max-w-6xl space-y-5`,children:[(0,_.jsxs)(`div`,{className:`print:hidden`,children:[(0,_.jsx)(`h1`,{className:`text-2xl font-semibold tracking-tight text-slate-900`,children:`Student ID cards`}),(0,_.jsx)(`p`,{className:`mt-1 text-sm text-slate-500`,children:`Pick a template, set school branding, then print for a class.`})]}),(0,_.jsxs)(`div`,{className:`flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm print:hidden sm:flex-row sm:flex-wrap sm:items-end sm:justify-between`,children:[(0,_.jsxs)(`div`,{className:`flex flex-wrap items-end gap-3`,children:[(0,_.jsxs)(`div`,{children:[(0,_.jsx)(`label`,{className:`mb-1.5 block text-xs font-medium text-slate-500`,children:`Class`}),(0,_.jsx)(`select`,{value:c,onChange:e=>{b(e.target.value),S(``),w(null)},className:`${y} min-w-[160px]`,children:a?(0,_.jsx)(`option`,{children:`Loading…`}):i.length===0?(0,_.jsx)(`option`,{children:`No classes`}):i.map(e=>(0,_.jsx)(`option`,{value:e.id,children:e.className},e.id))})]}),j&&(j.sections?.length??0)>0&&(0,_.jsxs)(`div`,{children:[(0,_.jsx)(`label`,{className:`mb-1.5 block text-xs font-medium text-slate-500`,children:`Section`}),(0,_.jsxs)(`select`,{value:x,onChange:e=>{S(e.target.value),w(null)},className:`${y} min-w-[120px]`,children:[(0,_.jsx)(`option`,{value:``,children:`All`}),j.sections.map(e=>(0,_.jsx)(`option`,{value:e.id,children:e.sectionName},e.id))]})]}),(0,_.jsxs)(`div`,{children:[(0,_.jsx)(`label`,{className:`mb-1.5 block text-xs font-medium text-slate-500`,children:`Preview student`}),(0,_.jsxs)(`div`,{className:`flex items-center gap-1.5`,children:[(0,_.jsx)(`button`,{type:`button`,onClick:()=>{I>0&&w(P[I-1].id)},disabled:I<=0,className:`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30`,"aria-label":`Previous student`,children:(0,_.jsx)(l,{size:11})}),(0,_.jsx)(`select`,{value:C??``,onChange:e=>w(e.target.value),disabled:P.length===0,className:`${y} min-w-[180px]`,children:P.length===0?(0,_.jsx)(`option`,{value:``,children:`No students`}):P.map(e=>(0,_.jsx)(`option`,{value:e.id,children:e.name},e.id))}),(0,_.jsx)(`button`,{type:`button`,onClick:()=>{I<P.length-1&&w(P[I+1].id)},disabled:I<0||I>=P.length-1,className:`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30`,"aria-label":`Next student`,children:(0,_.jsx)(n,{size:11})})]})]})]}),(0,_.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,_.jsxs)(`label`,{className:`inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600`,children:[(0,_.jsx)(`input`,{type:`checkbox`,checked:T,onChange:e=>E(e.target.checked),className:`rounded border-slate-300 text-sky-600 focus:ring-sky-500`}),`Include back`]}),(0,_.jsxs)(`button`,{type:`button`,onClick:()=>{P.length===0?r.error(`No students in this class`):(O(!0),setTimeout(()=>{window.print(),O(!1)},200))},disabled:P.length===0,className:`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40`,children:[(0,_.jsx)(o,{size:12}),`Print class (`,P.length,`)`]})]})]}),N&&P.length===0?(0,_.jsx)(`div`,{className:`flex justify-center py-16 print:hidden`,children:(0,_.jsx)(s,{compact:!0,label:`Loading students`})}):P.length===0?(0,_.jsxs)(`div`,{className:`rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center print:hidden`,children:[(0,_.jsx)(`p`,{className:`text-sm font-medium text-slate-800`,children:`No active students in this class`}),(0,_.jsx)(`p`,{className:`mt-1 text-sm text-slate-500`,children:`Choose another class or add students first.`})]}):(0,_.jsx)(p,{student:F,externalCardData:F?L(F):void 0,onCardDataChange:e=>{A(t=>({...t,template:e.template,photoPosition:e.photoPosition,photoShape:e.photoShape,showPunchHole:e.showPunchHole,showBarcode:e.showBarcode,showSignature:e.showSignature,showWatermark:e.showWatermark,showQrCode:e.showQrCode,schoolName:e.schoolName,schoolSubtitle:e.schoolSubtitle,schoolLogoUrl:e.schoolLogoUrl,cardTitle:e.cardTitle,principalName:e.principalName,principalSignatureText:e.principalSignatureText,principalSignatureUrl:e.principalSignatureUrl,schoolAddress:e.schoolAddress,schoolPhone:e.schoolPhone,schoolEmail:e.schoolEmail,schoolWebsite:e.schoolWebsite,backTitle:e.backTitle,backSubtitle:e.backSubtitle,rules:e.rules,academicSession:e.academicSession}))},showBack:T})]}),(0,_.jsx)(`div`,{id:`batch-id-cards-print-area`,className:`hidden print:block`,children:(0,_.jsx)(`div`,{className:`batch-print-grid`,children:P.map(e=>{let t=L(e);return(0,_.jsxs)(`div`,{className:`batch-card-unit`,children:[(0,_.jsx)(f,{data:t,isEditing:!1}),T&&(0,_.jsx)(`div`,{className:`mt-2`,children:(0,_.jsx)(d,{data:t,isEditing:!1})})]},e.id)})})})]})}export{b as default};
// Reference pages use PDF page numbers (including the cover).
const PU4 = (() => {
 const root='https://pu.edu.pk/', docs=root+'downloads/';
 const regulations=docs+'Admission-Regulations-Book.pdf', fees=docs+'Dues-Fee-Schedule-for-the-Year-2026-27.pdf', notice=root+'home/admission_notice/726';
 const rules={};
 function rule(page,ids,type='general'){for(const id of ids.split(' '))rules[id]={page,type}}
 rule(38,'900505');rule(39,'900419 900261');rule(41,'900137');rule(42,'900395 900449');rule(44,'900117 900498');
 rule(52,'900214');rule(54,'900396 900350 900669 900670');rule(57,'2004 900146');rule(58,'900578 900579 900464 900465');rule(59,'900276 900277 900650');rule(60,'3905 900403');rule(61,'4504 900501');
 rule(69,'2206 2208 900422 900423');rule(70,'900445 900446 900447 900448');rule(77,'900371 900372');
 rule(82,'670008','engineering');rule(111,'900176','law');rule(113,'4001 900725','bio');rule(116,'6301 900570','bio');rule(117,'4101','bio');rule(118,'900208','bio');
 rule(128,'3801 3802','pharm');rule(130,'5101 900661 900709 900708','math');
 rule(147,'900097 900196','cs');rule(148,'900079 900080','cs');rule(149,'900098 900197','tech');rule(150,'900722','cs');rule(151,'900488 900489 900743','tech');
 rule(154,'900672 900673 900674');rule(155,'900678 900679');rule(156,'900377','tech');rule(156,'900154 900155');rule(161,'900521 900092','tech');rule(161,'900090');rule(166,'900664 900666');rule(167,'900665','tech');
 const criteria={
 general:'Intermediate or recognised equivalent. Check subject preferences and the test notice.',
 law:'Intermediate or equivalent, valid HEC LAT of at least 50%, PU admission test and age conditions. Check IBCC verification.',
 bio:'FSc Pre-Medical or equivalent with biology, chemistry and physics.',
 pharm:'Pre-Medical or equivalent with at least 60%. Review domicile and seat conditions.',
 engineering:'At least 60% in an accepted qualification. Check passing year, domicile, test and any foundation-course conditions.',
 math:'FSc, ICS, DAE or equivalent with mathematics.',
 cs:'At least 50% in HSSC or equivalent. Applicants without intermediate mathematics must complete six deficiency credits in year one.',
 tech:'At least 50% in a listed intermediate combination or 60% in a relevant DAE. Check IBCC equivalence if applicable.'
 };
 const merit=[];
 function add(year,page,name,codes,values,campus='Lahore'){
 values.forEach((score,i)=>{if(score)merit.push({year,page,name,codes:codes.split(' '),campus,score,semester:i<2?'First':'Fifth',mode:i%2?'Evening / replica / self':'Morning'})});
 }
 function history(name,codes,pg,a,b=[],old=pg){add(2025,pg,name,codes,a);add(2023,old,name,codes,b)}
 history('Archaeology','900505',1,[49.42,,53.73],[59.1,63.5,60.85]);
 history('English literature','900419 900261',1,[77.73,68.51],[91.33,84.99,72.43,62.33]);
 history('French','900137',1,[59.67,,58.83],[49.85]);
 history('Philosophy','900117 900498',1,[49.88,,57.43],[55.24,,53.74]);
 history('Political science','900214',1,[79.49,,70.30],[86,,68]);
 history('Social work','900350 900396',1,[51.02,,50.01],[65.4,,58.1]);
 history('Applied psychology','3905 900403',1,[73.43,57.09,60.25,47.31],[84.6,75.21,64.34,48]);
 history('Clinical psychology','4504 900501',1,[79.43,71.68]);
 history('Commerce','2206 2208',2,[60.25,53.04,53.87,55.08]);
 history('Accounting & finance','900422 900423',2,[78.45,70]);
 history('E-commerce','900445 900446',2,[65.19,64.22]);
 history('Economics','900371 900372',2,[60.05,47.57],[71.57,51.51]);
 history('Electrical engineering','670008',2,[76.691],[79.319]);
 history('Law · University Law College','900176',4,[81.56],[84.65],3);
 history('Botany','4001 900725',4,[65,53,54,51],[76,65,69.5,55],3);
 history('Zoology','6301 900570',4,[60.30,,63.49],[84.70,62.55,69.31,55.93],3);
 history('Biochemistry','4101',4,[69.70,51.80,56.10]);
 history('Biotechnology','900208',4,[79.32,57.94]);
 history('Pharm-D','3801 3802',5,[91.34,81],[90.99,90.13],4);
 history('Mathematics','5101 900661 900709 900708',5,[59.65,,47.41],[82.50,61.98],4);
 history('Physics','5501 900617',5,[76.37,50.71,50.75,50.73],[82.63,58.70],4);
 history('Statistics','900113',5,[59.070,49.374,50.037],[65.368,48.90,53.92],4);
 history('Chemistry','4401',5,[72.08,52.11],[88.08,77.64],4);
 history('Geography','4604 900275',5,[42.18,35.05,47.96],[58.53,49.94,52.42],4);
 for(const [n,c,a,b,d] of [['Computer science','900097 900196',[87.18,83.33],[86.02],90.13],['Software engineering','900079 900080',[85.6,80.35],[83.55],89.23],['Information technology','900098 900197',[84.13],[,78.59],88.46]]){
 add(2025,5,n,c,a,'New Campus');add(2025,5,n,c,b,'Old Campus');add(2023,5,n,c,[d]);}
 history('Data science','900488 900489',5,[86.1,80.43],[88.72,87.18]);
 add(2025,5,'Artificial intelligence','900722',[85.51],'Old Campus');
 add(2025,5,'Cyber security','900743',[,78.72]);
 for(const [campus,list] of Object.entries({
 Gujranwala:[['BBA','900154 900155',55.64,44.24],['Commerce','900672 900673',44.29,40.71],['Computer science','900377 900378',81.77],['Information technology','900200 900201',79.17],['English','900324 900325',69.08,44.24],['Law','900320 900685',71.32]],
 Jhelum:[['Computer science','900521 900092',71.88],['BBA','900090',36.89,39.27],['English','',30.35],['Commerce','',34.36],['E-commerce','',41.15],['Accounting & finance','',56.36],['Law','900203',56]],
 Pothohar:[['Information technology','900665',52.2]]
 }))for(const [n,c,...a] of list)add(2025,6,n,c,a,campus);
 // UG entrants in 2026. Each band includes the examination charge separately.
 const bands=[];
 function band(name,codes,regular,self,exam=4800,selfExam=exam){
 bands.push({name,codes:codes.split(' '),regular,self,exam,selfExam})}
 band('FCIT · CS, SE, IT & Data Science','900097 900196 900079 900080 900098 900197 900488 900489',55000,132500,6000);
 band('FCIT · Artificial Intelligence','900722',55000,null,6000);
 band('FCIT · Cyber Security','900743',null,132500,6000);
 band('LLB','900176',55000,94400);
 band('Pharm-D','3801 3802',55000,132500);
 band('Electrical Engineering','670008',42790,null,9487);
 band('Chemical Engineering','2502',42790,94400,9487);
 band('Industrial Engineering','',35575,94400,9487);
 band('Accounting & Finance','900422 900423',45980,67760,5475);
 band('Accounting & Finance after CAF / ICAP','',50000,73900,5475);
 band('Accounting & Taxation, E-Commerce','900445 900446 900447 900448',42790,60500,5475);
 band('Commerce','2206 2208',29950,47300);
 band('Statistics, Biostatistics, Computational Statistics','900113 900506 900712 900713',29950,54450);
 band('Physics','5501 900617',35575,78650,6000);
 band('Chemistry','4401',35575,78650,4800,5900);
 band('Food Science','900577 900576',42790,94400,5500,4800);
 band('Agriculture','900381 900333 900242 5301 900425',35575,67760,4800,7590);
 band('English, Applied Psychology, Mathematics, Special Education, QPM','900419 900261 3905 900403 5101 900661 900709 900708',35575,78650);
 band('Botany','4001 900725',35575,94400);
 band('Biotechnology, Biochemistry, Zoology, MMG','4101 900208 6301 900570',42790,94400);
 band('Economics, Communication Studies','900371 900372 900522',35575,67760);
 band('BBA (IBA or HCBF), BBIT, Business Analytics','305 900085 901 900774 900775 2101 2106',42790,94400);
 band('Archaeology, Social Work, Geography, GIS, Applied Geology','900505 900350 900396 4604 900275',24700,54450);
 band('Disaster Management','900509',21000,54450);
 band('Political Science','900214',24700,null);
 band('Public Health','',24700,60500);
 band('Agri Business','900751',42790,60500);
 band('Arabic, Kashmir Studies, Persian, Punjabi, Urdu','900469',15750,null);
 band('Philosophy, Gender Studies, Physical Education, Information Management, Islamic Studies','900117 900498 900276 900277 900284',21000,47300);
 band('French, History','900137 900395',21000,null);
 band('Sociology, Criminology, Demography','2004 900146 900578 900579 900464 900465',24700,54450);
 band('Art & Design, Nutrition & Dietetics','',42790,85900);
 band('Allied Health · DPT, Audiology, MLT, Optometry & Vision Sciences','',null,132500);
 const events=[
 ['2026-11-17','Online applications begin'],['2026-11-30','Application deadline · 11:59 pm'],['2026-12-16','Written test results'],['2026-12-21','General interview window · select a department for its day','2026-12-24'],
 ['2027-01-04','General and first merit lists'],['2027-01-06','First list fee deadline'],['2027-01-07','Second merit list'],['2027-01-12','Second list fee deadline'],['2027-01-13','Third merit list'],['2027-01-16','Third list fee deadline'],['2027-01-18','Classes begin']];
 const timetables=PU_DATES8;
 return {regulations,fees,notice,docs,rules,criteria,merit,bands,events,timetables};
})();

import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import lessons from './lessons.js'
const origin=existsSync('site-url.txt')?read('site-url.txt','utf8').trim().replace(/\/*$/,'/'):''
if(origin&&!/^https:\/\/[a-zA-Z0-9.-]+\/[\w./%-]*$/.test(origin))throw Error('Enter the full HTTPS site URL in site-url.txt')
const guide='<div class="guide"><small>Crosswise solving guide</small><h1>How to solve <em>cryptic crosswords</em></h1><p>Most clues have a definition at one end and wordplay at the other. The definition tells you what the answer means. The wordplay tells you how to build it. Look for an indicator, a word that signals which operation to try.</p><p>The number in brackets tells you how many letters you need. Try each clue before opening its explanation, then practise on a daily puzzle.</p><div class="lessons">'+lessons.map(([name,tip,example,result],i)=>'<div class="panel" id="'+name.toLowerCase().replaceAll(' ','-')+'"><small>Lesson '+String(i+1).padStart(2,'0')+'</small><h2>'+name+'</h2><p>'+tip+'</p><p><b>'+example+'</b></p><details><summary>Show how it works</summary><p>'+result+'</p></details></div>').join('')+'</div><a class="primary action" href="index.html#daily/Beginner">Try a beginner crossword →</a></div>'
function render(file,title,description,content){
 const home=file==='index.html'
 const url=origin?origin+(home?'':file):undefined
 const graph={'@context':'https://schema.org','@type':home?'WebSite':'LearningResource',name:home?'Crosswise':title,description,url,inLanguage:'en-GB',isAccessibleForFree:true,about:'Cryptic crosswords',...(home?{}:{teaches:lessons.map(l=>l[0]),educationalLevel:'Beginner'})}
 write(file,`<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#123f35">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<meta property="og:site_name" content="Crosswise">
<meta property="og:locale" content="en_GB">
<meta property="og:type" content="${home?'website':'article'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}crosswise.png">
<meta property="og:image:alt" content="Crosswise daily cryptic crosswords. Learn to solve, one clue at a time.">
<meta name="twitter:card" content="summary_large_image">
${url?'<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'">':''}
<script type="application/ld+json">${JSON.stringify(graph)}</script>
</head><body>
<header><nav aria-label="Main"><a class="brand" href="${home?'#home':'index.html'}" aria-label="Crosswise home"><strong><i class="logo"></i>Crosswise</strong></a>
${home?'<button id="solve">Solve</button><button id="archive">Archive</button>':'<a class="navlink" href="index.html#daily/Beginner">Solve</a><a class="navlink" href="index.html#archive">Archive</a>'}
<a class="navlink" href="learn.html">Learn</a>
${home?'<button class="primary" id="newGame">Daily puzzles</button>':'<a class="primary action" href="index.html">Daily puzzles</a>'}</nav></header>
<main>${content}</main>
${home?'<dialog><form method="dialog"><button class="close" aria-label="Close">×</button></form><article></article></dialog><script src="layout.js"></script><script src="lessons.js"></script><script src="library.js"></script><script src="app.js"></script>':''}
</body></html>`)
}
render('index.html','Free Daily Cryptic Crosswords | Learn to Solve with Crosswise','Play free daily cryptic crosswords at beginner, intermediate and expert levels. Learn with hints, worked examples and explanations for every answer.',read('home.html','utf8'))
render('learn.html','How to Solve Cryptic Crosswords | 9 Clue Types Explained','Learn to solve cryptic crossword clues with nine worked examples. Spot anagrams, hidden words, reversals and more, then practise in a free daily puzzle.',guide)
write('robots.txt','User-agent: *\nAllow: /\n'+(origin?'\nSitemap: '+origin+'sitemap.xml\n':''))
if(origin)write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','learn.html'].map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>')
export const files=['index.html','learn.html','app.js','layout.js','lessons.js','style.css','library.js','favicon.svg','crosswise.png','robots.txt',...(origin?['sitemap.xml']:[])]

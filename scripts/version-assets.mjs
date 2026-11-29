import {readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

// Pages caches JS/CSS for ten minutes. Give every release a consistent module
// version so returning players cannot mix a new page with an old game engine.
const directory=resolve(process.argv[2]??'dist');
const version=process.env.GITHUB_SHA??'local';
if(!/^[a-zA-Z0-9._-]+$/.test(version))throw new Error('Invalid asset version');
async function versionPages(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const path=resolve(dir,entry.name);
    if(entry.isDirectory()){await versionPages(path);continue;}
    if(entry.name.endsWith('.js')){
      const source=await readFile(path,'utf8');
      await writeFile(path,source.replace(/(from\s*['"]\.\.?\/[^'"?]+\.js)(?:\?[^'"]*)?(['"])/g,`$1?v=${version}$2`).replace(/(['"])(art\/[^'"?]+\.(?:png|svg|jpg|webp))(?:\?[^'"]*)?\1/g,`$1$2?v=${version}$1`));
      continue;
    }
    if(!entry.name.endsWith('.html'))continue;
    const html=await readFile(path,'utf8');
    await writeFile(path,html.replace(/((?:src|href)="(?:game\.js|pet\.js|style\.css|pet\.css|icon\.svg|(?:\.\.\/)?downloads\/[^"?]+\.zip|art\/[^"?]+\.svg))(?:\?[^"]*)?"/g,`$1?v=${version}"`));
  }
}
await versionPages(directory);

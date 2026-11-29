import {mkdir,copyFile,cp,writeFile,mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=process.argv[2]?resolve(process.argv[2]):await mkdtemp(join(tmpdir(),'boring-piano-cat-'));
const app=join(out,'弹琴猫.app'),contents=join(app,'Contents'),resources=join(contents,'Resources');
await mkdir(join(contents,'MacOS'),{recursive:true});await mkdir(join(resources,'web'),{recursive:true});
for(const file of ['piano-cats.js','piano-audio.js','piano-scores.js','piano-round.js','piano-music.js','sounds.js'])await copyFile(join(root,'dist',file),join(resources,'web',file));
await cp(join(root,'dist/piano-pet'),join(resources,'web/piano-pet'),{recursive:true});
await writeFile(join(contents,'Info.plist'),`<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleExecutable</key><string>PianoCat</string><key>CFBundleIdentifier</key><string>games.theboring.pianocat</string><key>CFBundleName</key><string>弹琴猫</string><key>CFBundleDisplayName</key><string>弹琴猫</string><key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>1.0</string><key>CFBundlePackageType</key><string>APPL</string><key>LSMinimumSystemVersion</key><string>12.0</string><key>LSUIElement</key><true/><key>NSHighResolutionCapable</key><true/><key>NSHumanReadableCopyright</key><string>© 2026 Ruilin Gao and Lin Zhong</string></dict></plist>`);
const sdk=execFileSync('xcrun',['--show-sdk-path'],{encoding:'utf8'}).trim();
const binaries=[];
for(const arch of ['arm64','x86_64']){
 const binary=join(out,'PianoCat-'+arch);binaries.push(binary);
 execFileSync('xcrun',['swiftc',join(root,'desktop/PianoCat.swift'),'-O','-sdk',sdk,'-target',arch+'-apple-macos12.0','-framework','AppKit','-framework','WebKit','-o',binary],{stdio:'inherit'});
}
execFileSync('lipo',['-create',...binaries,'-output',join(contents,'MacOS/PianoCat')],{stdio:'inherit'});
execFileSync('codesign',['--force','--deep','--sign','-',app],{stdio:'inherit'});
execFileSync('codesign',['--verify','--deep','--strict',app],{stdio:'inherit'});
const zip=join(out,'Boring-Piano-Cat-Mac.zip');execFileSync('ditto',['-c','-k','--sequesterRsrc','--keepParent',app,zip],{stdio:'inherit'});
console.log(JSON.stringify({app,zip}));

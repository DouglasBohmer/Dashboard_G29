// Execute após pio run -e g29 em um checkout sem credenciais locais.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const raiz=path.resolve(__dirname,'../..');
process.chdir(__dirname);
const core=process.env.PLATFORMIO_CORE_DIR || path.join(os.homedir(),'.platformio');
const arduino=path.join(core,'packages/framework-arduinoespressif32/tools');
const pasta=path.join(raiz,'.pio/build/g29');
if (fs.readdirSync(path.join(raiz,'include')).some(n=>n.endsWith('.local.h'))) throw Error('Gere a distribuição em um checkout limpo.');
require('esbuild').buildSync({entryPoints:['usb.mjs'],bundle:true,minify:true,format:'iife',globalName:'USB',outfile:'recursos/usb.js'});
const licencas=['esptool-js/LICENSE','esp-flasher-stub/LICENSE-MIT','atob-lite/LICENSE.md','pako/LICENSE','fflate/LICENSE'];
fs.writeFileSync('recursos/LICENCAS-USB.txt',licencas.map(n=>n+'\n'+fs.readFileSync('node_modules/'+n,'utf8')).join('\n\n'));
const fw=fs.readFileSync(path.join(pasta,'firmware.bin'));
const marca='G29-PAGINAS-01';
const pos=fw.indexOf(marca);
if(pos<0||fw.lastIndexOf(marca)!==pos||fw.subarray(pos+16,pos+8720).some(x=>x!==0))throw Error('Bloco inválido.');
const dados={pos:pos+16,app:fw.toString('base64'),
  boot:fs.readFileSync(path.join(pasta,'bootloader.bin'),'base64'),
  part:fs.readFileSync(path.join(pasta,'partitions.bin'),'base64'),
  ota:fs.readFileSync(path.join(arduino,'partitions/boot_app0.bin'),'base64'),
  espota:fs.readFileSync(path.join(arduino,'espota.py'),'utf8'),script:fs.readFileSync('Atualizar.py','utf8')};
fs.mkdirSync('firmware',{recursive:true});
fs.writeFileSync('firmware/imagens.js','const imagens='+JSON.stringify(dados)+';\n');
console.log('ESP32',fw.length,'bytes. Bloco em',pos+16);

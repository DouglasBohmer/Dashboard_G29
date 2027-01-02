import {Transport,ESPLoader} from 'esptool-js';
import {zipSync,strToU8} from 'fflate';
export async function gravar(porta,fileArray,status) {
  const transport = new Transport(porta);
  try {
    const esp = new ESPLoader({transport,baudrate:460800,romBaudrate:115200,
      terminal:{clean(){},write(){},writeLine(){}}});
    status('Identificando a placa ESP32…');
    await esp.main();
    if(esp.chip.CHIP_NAME!=='ESP32')throw Error('Placa diferente do ESP32 do G29. Gravação cancelada.');
    await esp.writeFlash({fileArray,flashMode:'keep',flashFreq:'keep',flashSize:'keep',
      eraseAll:false,compress:true,reportProgress:(i,n,total)=>status('Gravando '+(i+1)+' de 4…',i*25+25*n/total)});
    await esp.after('hard_reset');
  } finally {
    await transport.disconnect().catch(()=>{});
  }
}
export function zip(firmware,ip) {
  return zipSync({'G29.bin':firmware,'espota.py':strToU8(imagens.espota),
    'Atualizar.py':strToU8(imagens.script.replace('IP_DO_PAINEL',ip)),
    'LEIA-ME.txt':strToU8('Extraia todos os arquivos. Com o computador e o display na mesma rede local de confiança, execute Atualizar.py com Python 3. Confirme o IP exibido no painel e digite a senha de atualização cadastrada por USB. O espota.py é a ferramenta do Arduino-ESP32. https://github.com/espressif/arduino-esp32')});
}

// Original illustrations have already been generated and reviewed on this archive branch.
// Only resolve immutable licensed inputs. Do not bundle private files from other projects.
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const files={
  'U.png':['H01-v4/public/U.png','bdeb374dd0b52e304fd1b67ff00ae488b059610c76b5f1a58005cff3c869f00d'],
  'T.png':['H01-v4/public/T.png','6afbead48a40cb9dd993851b99144a97170db5fb9da7ab4bdbded6eff7f118f2'],
  'D.png':['H01-v3/public/7B02.png','695f91c076ad32d71e0df690ed00fb91b240b39d4731939eaf74f262cdb34333'],
  'A.png':['H02-v1/public/A.png','be8af048790bb755e4c444217c01587e9dd8df960518aea769bd722f7ae97b52'],
  'B.png':['H02-v1/public/B.png','9e46137c814965827f1ffc9b27a08c41a94683c092012318296d047c17c63a94'],
  'C.png':['H02-v1/public/C.png','08880ea21a9a7b14955024eec9bd2260305d46c66d7a554f8b646da3842c7cdd'],
  'identity.svg':['H02-v1/public/identity.svg','bd2780a7564ae916b2d014b0755d51c835e29d2a8d017a4e908fa1e688d2259e'],
};
export function prepareImages(write=false){
  if(write)mkdirSync('public',{recursive:true});
  for(const [dest,[src,digest]] of Object.entries(files)){
    const data=readFileSync('../'+src);
    if(createHash('sha256').update(data).digest('hex')!==digest)throw Error(src+' changed');
    if(write)writeFileSync('public/'+dest,data);
  }
  console.log(Object.keys(files).length,'archive asset hashes verified');
}
if(process.argv.includes('--prepare-assets'))prepareImages(true);

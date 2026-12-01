import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as runtime from './game-runtime.mjs';
import * as previewRecognition from './lunch-break/recognition.mjs';
import * as previewDebug from './lunch-break/model-debug.mjs';

test('both published game pages load the same recognition entry',()=>{
  const shared=new URL('./game-runtime.mjs',import.meta.url);
  for(const path of ['./index.html','./lunch-break/index.html']){
    const html=new URL(path,import.meta.url);
    const entry=readFileSync(html,'utf8').match(/<script\s+type="module"\s+src="([^"]+)"/)[1];
    const app=new URL(entry,html);
    const code=readFileSync(app,'utf8');
    const from=code.match(/import\s*\{[^}]*\bsetupRecognition\b[^}]*\}\s*from\s*['"]([^'"]+)['"]/)[1];
    assert.equal(new URL(from,app).href,shared.href);
  }
});

test('legacy UI imports delegate to the shared recognition and model',()=>{
  for(const api of [previewRecognition,previewDebug]){
    for(const [name,value] of Object.entries(api))assert.equal(value,runtime[name],name);
  }
  assert.equal(typeof previewRecognition.setupRecognition,'function');
  assert.equal(typeof previewDebug.createModelDebug,'function');
});

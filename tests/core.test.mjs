import {test} from "node:test"; import assert from "node:assert/strict";

import {REGRAS,analisar,diaPorFinal} from "../src/core.js";
test("três estados no recorte",()=>assert.deepEqual(Object.keys(REGRAS).sort(),["GO","PR","SP"]));
test("SP final 1 vence 11/01",()=>assert.equal(diaPorFinal(REGRAS.SP,1),"2027-01-11"));
test("GO data única",()=>assert.equal(diaPorFinal(REGRAS.GO,7),"2027-01-15"));
test("desconto aplicado",()=>{const r=analisar({uf:"GO",final:3,valor:1000}); assert.match(r.itens[3].valor,/80/);});
test("fora do recorte e null honesto",()=>{const r=analisar({uf:"MG",final:1,valor:1000}); assert.match(r.resumo,/null/); assert.equal(r.nível,"atenção");});
test("entrada extrema não quebra",()=>assert.ok(analisar({uf:"",final:99,valor:-5}).título));
